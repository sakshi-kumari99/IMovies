const router = require('express').Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  toggleWishlist,
  markNotificationsRead,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/wishlist/:movieId', protect, toggleWishlist);
router.put('/notifications/read', protect, markNotificationsRead);

module.exports = router;
