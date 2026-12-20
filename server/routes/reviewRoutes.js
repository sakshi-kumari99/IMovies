const router = require('express').Router();
const { getMovieReviews, addOrUpdateReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/movie/:movieId', getMovieReviews);
router.post('/movie/:movieId', protect, addOrUpdateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
