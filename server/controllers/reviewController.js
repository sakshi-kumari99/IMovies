const Review = require('../models/Review');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking');

const refreshMovieRating = async (movieId) => {
  const stats = await Review.aggregate([
    { $match: { movieId } },
    { $group: { _id: '$movieId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    await Movie.findByIdAndUpdate(movieId, {
      userRatingAvg: Math.round(stats[0].avg * 10) / 10,
      votesCount: stats[0].count,
    });
  }
};

exports.getMovieReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ movieId: req.params.movieId }).sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

exports.addOrUpdateReview = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const { rating, title, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required.' });
    }
    const verified = await Booking.exists({
      userId: req.user._id,
      movieId,
      status: 'confirmed',
    });

    const review = await Review.findOneAndUpdate(
      { movieId, userId: req.user._id },
      {
        movieId,
        userId: req.user._id,
        userName: req.user.name,
        rating: Math.min(10, Math.max(1, Number(rating))),
        title: title || '',
        comment: comment.trim(),
        verifiedBooking: Boolean(verified),
      },
      { new: true, upsert: true, runValidators: true }
    );

    await refreshMovieRating(review.movieId);
    res.status(201).json({ success: true, message: 'Review saved.', review });
  } catch (err) {
    next(err);
  }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, userId: req.user._id };
    const review = await Review.findOneAndDelete(filter);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    await refreshMovieRating(review.movieId);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};
