const router = require('express').Router();
const { createPaymentOrder, verifyAndConfirmPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyAndConfirmPayment);

module.exports = router;
