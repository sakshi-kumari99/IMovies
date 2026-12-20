const crypto = require('crypto');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const Seat = require('../models/Seat');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { releaseExpiredLocks } = require('../utils/seatHelpers');

const CONVENIENCE_FEE_RATE = 0.08;
const TAX_RATE = 0.05;
const LOCK_MINUTES = 10;

const calculatePricing = async (seats, couponCode = null) => {
  const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);
  const taxAmount = Math.round(convenienceFee * TAX_RATE * 100) / 100;
  let discountAmount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim(), active: true });
    if (coupon && coupon.validUntil > new Date() && coupon.usedCount < coupon.usageLimit && subtotal >= coupon.minOrderAmount) {
      discountAmount =
        coupon.discountType === 'percent'
          ? Math.min(Math.round((subtotal * coupon.discountValue) / 100), coupon.maxDiscount)
          : Math.min(coupon.discountValue, subtotal);
      appliedCoupon = coupon.code;
    }
  }

  const totalAmount = Math.max(0, Math.round(subtotal + convenienceFee + taxAmount - discountAmount));
  return { subtotal, convenienceFee, taxAmount: Math.round(taxAmount), discountAmount, appliedCoupon, totalAmount };
};

// Step 1: Lock seats atomically & create pending booking
exports.lockSeatsAndCreateBooking = async (req, res, next) => {
  try {
    const { showId, seatIds, couponCode } = req.body;
    if (!showId || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one seat.' });
    }
    if (seatIds.length > 10) {
      return res.status(400).json({ success: false, message: 'You can book up to 10 seats per transaction.' });
    }

    await releaseExpiredLocks(showId);

    const show = await Show.findById(showId)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating')
      .populate('theatreId', 'name city address')
      .populate('screenId', 'name format');

    if (!show) {
      return res.status(404).json({ success: false, message: 'Show not found.' });
    }

    const uniqueSeatIds = [...new Set(seatIds)];
    const lockExpiry = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);

    // Atomic conditional lock prevents race conditions when two users grab the same seat simultaneously
    const lockResult = await Seat.updateMany(
      {
        showId,
        seatId: { $in: uniqueSeatIds },
        $or: [
          { status: 'available' },
          { status: 'locked', lockedBy: req.user._id },
        ],
      },
      {
        $set: {
          status: 'locked',
          lockedBy: req.user._id,
          lockedUntil: lockExpiry,
        },
      }
    );

    if (lockResult.matchedCount !== uniqueSeatIds.length) {
      // Roll back seats we may have locked in this attempt if partially unavailable
      const lockedDocs = await Seat.find({ showId, seatId: { $in: uniqueSeatIds } });
      const unavailable = lockedDocs
        .filter((s) => !(s.status === 'locked' && s.lockedBy?.toString() === req.user._id.toString()))
        .map((s) => s.seatId);

      // Release only seats that aren't tied to an existing pending booking
      await Seat.updateMany(
        { showId, seatId: { $in: uniqueSeatIds }, lockedBy: req.user._id, status: 'locked', bookingId: null },
        { $set: { status: 'available', lockedBy: null, lockedUntil: null } }
      );

      return res.status(409).json({
        success: false,
        message: `Seat(s) ${unavailable.join(', ')} are no longer available. Please choose different seats.`,
        unavailableSeats: unavailable,
      });
    }

    const seats = await Seat.find({ showId, seatId: { $in: uniqueSeatIds } }).sort({ row: 1, col: 1 });
    const pricing = await calculatePricing(seats, couponCode);
    const bookingCode = `IMV-${Date.now().toString(36).toUpperCase().slice(-5)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const booking = await Booking.create({
      bookingCode,
      userId: req.user._id,
      showId: show._id,
      movieId: show.movieId._id,
      theatreId: show.theatreId._id,
      screenName: show.screenId?.name || 'Hall 1',
      city: show.city,
      showDate: show.date,
      showTime: show.time,
      language: show.language,
      format: show.format,
      seats: seats.map((s) => ({ seatId: s.seatId, tier: s.tier, price: s.price })),
      subtotal: pricing.subtotal,
      convenienceFee: pricing.convenienceFee,
      taxAmount: pricing.taxAmount,
      discountAmount: pricing.discountAmount,
      couponCode: pricing.appliedCoupon,
      totalAmount: pricing.totalAmount,
      status: 'pending',
      expiresAt: lockExpiry,
      qrPayload: JSON.stringify({
        code: bookingCode,
        movie: show.movieId.title,
        theatre: show.theatreId.name,
        date: show.date,
        time: show.time,
        seats: uniqueSeatIds,
      }),
    });

    await Seat.updateMany(
      { showId, seatId: { $in: uniqueSeatIds }, lockedBy: req.user._id },
      { $set: { bookingId: booking._id } }
    );

    const populated = await Booking.findById(booking._id)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating genres')
      .populate('theatreId', 'name city address');

    res.status(201).json({
      success: true,
      message: `Seats reserved for ${LOCK_MINUTES} minutes. Complete payment to confirm.`,
      booking: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.applyCouponToBooking = async (req, res, next) => {
  try {
    const { bookingId, couponCode } = req.body;
    const booking = await Booking.findOne({ _id: bookingId, userId: req.user._id, status: 'pending' });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Pending booking not found.' });
    }

    if (!couponCode) {
      const pricing = await calculatePricing(booking.seats, null);
      booking.discountAmount = 0;
      booking.couponCode = null;
      booking.totalAmount = pricing.totalAmount;
      await booking.save();
      return res.json({ success: true, message: 'Coupon removed.', booking });
    }

    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim(), active: true });
    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid coupon code.' });
    }
    if (coupon.validUntil < new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired.' });
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'This coupon usage limit has been reached.' });
    }
    if (booking.subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }

    const pricing = await calculatePricing(booking.seats, coupon.code);
    booking.discountAmount = pricing.discountAmount;
    booking.couponCode = pricing.appliedCoupon;
    booking.totalAmount = pricing.totalAmount;
    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating genres')
      .populate('theatreId', 'name city address');

    res.json({
      success: true,
      message: `Coupon ${coupon.code} applied! You saved ₹${pricing.discountAmount}.`,
      booking: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating genres languages')
      .populate('theatreId', 'name city address')
      .populate('paymentId', 'method mode status gatewayPaymentId orderId createdAt')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, userId: req.user._id };
    const booking = await Booking.findOne(filter)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating genres languages')
      .populate('theatreId', 'name city address landmark')
      .populate('paymentId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, userId: req.user._id };
    const booking = await Booking.findOne(filter);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled.' });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Seat.updateMany(
      { showId: booking.showId, seatId: { $in: booking.seats.map((s) => s.seatId) } },
      { $set: { status: 'available', lockedBy: null, lockedUntil: null, bookingId: null } }
    );

    const bookedCount = await Seat.countDocuments({ showId: booking.showId, status: { $in: ['booked', 'blocked'] } });
    await Show.findByIdAndUpdate(booking.showId, { bookedSeatsCount: bookedCount });

    await User.findByIdAndUpdate(booking.userId, {
      $push: {
        notifications: {
          title: 'Booking Cancelled',
          message: `Booking ${booking.bookingCode} has been cancelled and seats released.`,
          type: 'booking',
        },
      },
    });

    res.json({ success: true, message: 'Booking cancelled and seats released.', booking });
  } catch (err) {
    next(err);
  }
};
