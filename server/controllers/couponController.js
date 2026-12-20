const Coupon = require('../models/Coupon');

exports.getActiveCoupons = async (_req, res, next) => {
  try {
    const coupons = await Coupon.find({
      active: true,
      validUntil: { $gt: new Date() },
    }).sort({ discountValue: -1 });
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;
    const coupon = await Coupon.findOne({ code: (code || '').toUpperCase().trim(), active: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    if (coupon.validUntil < new Date()) return res.status(400).json({ success: false, message: 'Coupon expired.' });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ success: false, message: 'Coupon limit reached.' });
    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({ success: false, message: `Minimum order ₹${coupon.minOrderAmount} required.` });
    }
    const discount =
      coupon.discountType === 'percent'
        ? Math.min(Math.round((orderAmount * coupon.discountValue) / 100), coupon.maxDiscount)
        : Math.min(coupon.discountValue, orderAmount);

    res.json({ success: true, coupon, discount });
  } catch (err) {
    next(err);
  }
};

exports.getAllCouponsAdmin = async (_req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, message: 'Coupon created.', coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
};
