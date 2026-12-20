const router = require('express').Router();
const {
  getActiveCoupons,
  validateCoupon,
  getAllCouponsAdmin,
  createCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getActiveCoupons);
router.post('/validate', validateCoupon);
router.get('/admin', protect, adminOnly, getAllCouponsAdmin);
router.post('/', protect, adminOnly, createCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

module.exports = router;
