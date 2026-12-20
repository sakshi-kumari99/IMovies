const Show = require('../models/Show');
const Seat = require('../models/Seat');
const Screen = require('../models/Screen');
const Theatre = require('../models/Theatre');
const { generateSeatsForShow, releaseExpiredLocks } = require('../utils/seatHelpers');

exports.getShows = async (req, res, next) => {
  try {
    const { movieId, theatreId, city, date, format } = req.query;
    const filter = { active: true };
    if (movieId) filter.movieId = movieId;
    if (theatreId) filter.theatreId = theatreId;
    if (city && city !== 'All') filter.city = city;
    if (date) filter.date = date;
    if (format && format !== 'All') filter.format = format;

    const shows = await Show.find(filter)
      .populate('movieId', 'title slug posterUrl bannerUrl durationMinutes ageRating languages genres imdbRating')
      .populate('theatreId', 'name city address rating amenities image')
      .populate('screenId', 'name format soundSystem rows cols')
      .sort({ date: 1, time: 1 });

    res.json({ success: true, count: shows.length, shows });
  } catch (err) {
    next(err);
  }
};

exports.getShowById = async (req, res, next) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movieId')
      .populate('theatreId')
      .populate('screenId');

    if (!show) {
      return res.status(404).json({ success: false, message: 'Show not found.' });
    }
    res.json({ success: true, show });
  } catch (err) {
    next(err);
  }
};

exports.getShowSeats = async (req, res, next) => {
  try {
    const { id } = req.params;
    await releaseExpiredLocks(id);

    const show = await Show.findById(id)
      .populate('movieId', 'title posterUrl bannerUrl durationMinutes ageRating imdbRating genres')
      .populate('theatreId', 'name city address amenities')
      .populate('screenId', 'name format soundSystem rows cols vipRows premiumRows');

    if (!show) {
      return res.status(404).json({ success: false, message: 'Show not found.' });
    }

    let seats = await Seat.find({ showId: id }).sort({ row: 1, col: 1 });
    if (seats.length === 0) {
      await generateSeatsForShow(show, show.screenId, 0.15);
      seats = await Seat.find({ showId: id }).sort({ row: 1, col: 1 });
    }

    const currentUserId = req.user?._id?.toString() || null;
    const formattedSeats = seats.map((s) => ({
      _id: s._id,
      seatId: s.seatId,
      row: s.row,
      col: s.col,
      tier: s.tier,
      price: s.price,
      status: s.status === 'locked' && s.lockedBy?.toString() === currentUserId ? 'mine' : s.status,
      lockedUntil: s.lockedUntil,
    }));

    res.json({ success: true, show, seats: formattedSeats });
  } catch (err) {
    next(err);
  }
};

exports.createShow = async (req, res, next) => {
  try {
    const { movieId, theatreId, screenId, date, time, language, format, pricing } = req.body;
    const theatre = await Theatre.findById(theatreId);
    if (!theatre) return res.status(404).json({ success: false, message: 'Theatre not found.' });

    let screen = screenId ? await Screen.findById(screenId) : await Screen.findOne({ theatreId });
    if (!screen) {
      screen = await Screen.create({
        theatreId,
        name: 'Hall 1',
        format: format || 'IMAX',
        rows: 10,
        cols: 14,
        totalSeats: 140,
      });
    }

    const show = await Show.create({
      movieId,
      theatreId,
      screenId: screen._id,
      city: theatre.city,
      date,
      time,
      language: language || 'English',
      format: format || screen.format || 'IMAX',
      pricing: pricing || { standard: 240, premium: 360, vip: 580 },
      totalSeats: screen.rows * screen.cols,
    });

    await generateSeatsForShow(show, screen, 0);
    const populated = await Show.findById(show._id)
      .populate('movieId', 'title')
      .populate('theatreId', 'name city')
      .populate('screenId', 'name');

    res.status(201).json({ success: true, message: 'Show created with full seat layout.', show: populated });
  } catch (err) {
    next(err);
  }
};

exports.deleteShow = async (req, res, next) => {
  try {
    const show = await Show.findByIdAndDelete(req.params.id);
    if (!show) return res.status(404).json({ success: false, message: 'Show not found.' });
    await Seat.deleteMany({ showId: show._id });
    res.json({ success: true, message: 'Show removed.' });
  } catch (err) {
    next(err);
  }
};

exports.updateSeatStatusAdmin = async (req, res, next) => {
  try {
    const { showId, seatIds, status } = req.body;
    if (!['available', 'blocked', 'booked'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid seat status.' });
    }
    await Seat.updateMany(
      { showId, seatId: { $in: seatIds } },
      { $set: { status, lockedBy: null, lockedUntil: null } }
    );
    const bookedCount = await Seat.countDocuments({ showId, status: { $in: ['booked', 'blocked'] } });
    await Show.findByIdAndUpdate(showId, { bookedSeatsCount: bookedCount });
    res.json({ success: true, message: `Updated ${seatIds.length} seat(s) to ${status}.` });
  } catch (err) {
    next(err);
  }
};
