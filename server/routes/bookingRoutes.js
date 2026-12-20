const router = require('express').Router();
const {
  lockSeatsAndCreateBooking,
  applyCouponToBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/lock', lockSeatsAndCreateBooking);
router.post('/apply-coupon', applyCouponToBooking);
router.get('/my', getMyBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

module.exports = router;
