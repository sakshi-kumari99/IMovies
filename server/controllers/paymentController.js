const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Seat = require('../models/Seat');
const Show = require('../models/Show');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { sendEmail, buildBookingEmailHtml } = require('../utils/emailService');

const isRazorpayConfigured = () =>
  Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_ID.includes('your_key_id')
  );

const getRazorpayClient = () => {
  if (!isRazorpayConfigured()) return null;
  const Razorpay = require('razorpay');
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findOne({ _id: bookingId, userId: req.user._id, status: 'pending' })
      .populate('movieId', 'title')
      .populate('theatreId', 'name');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Active pending booking not found or expired.' });
    }
    if (booking.expiresAt && booking.expiresAt < new Date()) {
      return res.status(410).json({ success: false, message: 'Your seat hold expired. Please select seats again.' });
    }

    const rzp = getRazorpayClient();
    if (rzp) {
      const order = await rzp.orders.create({
        amount: booking.totalAmount * 100,
        currency: 'INR',
        receipt: booking.bookingCode,
        notes: { bookingId: booking._id.toString(), userEmail: req.user.email },
      });

      const payment = await Payment.create({
        bookingId: booking._id,
        userId: req.user._id,
        orderId: order.id,
        amount: booking.totalAmount,
        currency: 'INR',
        mode: 'razorpay_test',
        method: 'razorpay_test',
        status: 'created',
      });

      return res.json({
        success: true,
        mode: 'razorpay_test',
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: booking.totalAmount * 100,
        currency: 'INR',
        paymentDbId: payment._id,
        bookingCode: booking.bookingCode,
      });
    }

    // Clearly labeled built-in test mode simulation when gateway credentials aren't configured
    const simulatedOrderId = `order_sim_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user._id,
      orderId: simulatedOrderId,
      amount: booking.totalAmount,
      currency: 'INR',
      mode: 'simulated_test',
      method: 'demo_test',
      status: 'created',
    });

    res.json({
      success: true,
      mode: 'simulated_test',
      message: 'Razorpay credentials not set. Running in clearly labeled test-mode checkout.',
      orderId: simulatedOrderId,
      amount: booking.totalAmount * 100,
      currency: 'INR',
      paymentDbId: payment._id,
      bookingCode: booking.bookingCode,
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyAndConfirmPayment = async (req, res, next) => {
  try {
    const { bookingId, orderId, paymentId, signature, method } = req.body;
    const booking = await Booking.findOne({ _id: bookingId, userId: req.user._id })
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating')
      .populate('theatreId', 'name city address');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    if (booking.status === 'confirmed') {
      return res.json({ success: true, message: 'Booking already confirmed.', booking });
    }

    const payment = await Payment.findOne({ bookingId: booking._id, orderId });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment order not found.' });
    }

    // Verify HMAC signature if real Razorpay test mode was used
    if (payment.mode === 'razorpay_test') {
      const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');
      if (expected !== signature) {
        payment.status = 'failed';
        await payment.save();
        return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
      }
    }

    payment.gatewayPaymentId = paymentId || `pay_sim_${crypto.randomBytes(5).toString('hex')}`;
    payment.signature = signature || 'simulated_test_signature';
    payment.method = method || (payment.mode === 'razorpay_test' ? 'razorpay_test' : 'demo_test');
    payment.status = 'paid';
    await payment.save();

    booking.status = 'confirmed';
    booking.paymentId = payment._id;
    booking.expiresAt = null;
    await booking.save();

    // Permanently book seats
    await Seat.updateMany(
      { showId: booking.showId, seatId: { $in: booking.seats.map((s) => s.seatId) } },
      { $set: { status: 'booked', lockedBy: null, lockedUntil: null, bookingId: booking._id } }
    );

    const bookedCount = await Seat.countDocuments({
      showId: booking.showId,
      status: { $in: ['booked', 'blocked'] },
    });
    await Show.findByIdAndUpdate(booking.showId, { bookedSeatsCount: bookedCount });

    if (booking.couponCode) {
      await Coupon.findOneAndUpdate({ code: booking.couponCode }, { $inc: { usedCount: 1 } });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        notifications: {
          title: 'Ticket Confirmed!',
          message: `${booking.movieId.title} • ${booking.showDate} ${booking.showTime} • Seats: ${booking.seats.map((s) => s.seatId).join(', ')}`,
          type: 'booking',
        },
      },
    });

    await sendEmail({
      to: req.user.email,
      subject: `Your IMovies Ticket: ${booking.movieId.title} (${booking.bookingCode})`,
      text: `Booking ${booking.bookingCode} confirmed for ${booking.movieId.title} at ${booking.theatreId.name} on ${booking.showDate} ${booking.showTime}. Seats: ${booking.seats.map((s) => s.seatId).join(', ')}. Total: ₹${booking.totalAmount}.`,
      html: buildBookingEmailHtml(booking, booking.movieId.title, booking.theatreId.name),
    });

    const finalBooking = await Booking.findById(booking._id)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating genres languages')
      .populate('theatreId', 'name city address landmark')
      .populate('paymentId');

    res.json({
      success: true,
      message: 'Payment verified and ticket confirmed!',
      booking: finalBooking,
    });
  } catch (err) {
    next(err);
  }
};
