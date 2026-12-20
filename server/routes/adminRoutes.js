const router = require('express').Router();
const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  getAllBookings,
  getAllPayments,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.get('/bookings', getAllBookings);
router.get('/payments', getAllPayments);

module.exports = router;
