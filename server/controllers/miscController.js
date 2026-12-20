const { Subscriber, ContactMessage } = require('../models/Misc');

exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });
    const existing = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.json({ success: true, message: 'You are already subscribed to IMovies updates!' });
    }
    await Subscriber.create({ email: email.toLowerCase().trim() });
    res.status(201).json({ success: true, message: 'Subscribed! Exclusive movie drops & offers coming your way.' });
  } catch (err) {
    next(err);
  }
};

exports.submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ success: true, message: 'Message received! Our support team will respond shortly.' });
  } catch (err) {
    next(err);
  }
};
