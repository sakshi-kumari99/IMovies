const Theatre = require('../models/Theatre');
const Screen = require('../models/Screen');
const Show = require('../models/Show');

exports.getTheatres = async (req, res, next) => {
  try {
    const { city, search } = req.query;
    const filter = { active: true };
    if (city && city !== 'All') filter.city = city;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }
    const theatres = await Theatre.find(filter).sort({ rating: -1, name: 1 });
    const screens = await Screen.find({ theatreId: { $in: theatres.map((t) => t._id) } });
    const enriched = theatres.map((t) => ({
      ...t.toObject(),
      screens: screens.filter((s) => s.theatreId.toString() === t._id.toString()),
    }));
    res.json({ success: true, theatres: enriched });
  } catch (err) {
    next(err);
  }
};

exports.getTheatreById = async (req, res, next) => {
  try {
    const theatre = await Theatre.findById(req.params.id);
    if (!theatre) {
      return res.status(404).json({ success: false, message: 'Theatre not found.' });
    }
    const screens = await Screen.find({ theatreId: theatre._id });
    const shows = await Show.find({ theatreId: theatre._id, active: true })
      .populate('movieId', 'title slug posterUrl durationMinutes imdbRating ageRating genres')
      .sort({ date: 1, time: 1 })
      .limit(40);
    res.json({ success: true, theatre, screens, shows });
  } catch (err) {
    next(err);
  }
};

exports.createTheatre = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.amenities === 'string') {
      body.amenities = body.amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (typeof body.formats === 'string') {
      body.formats = body.formats.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const theatre = await Theatre.create(body);
    // Auto-create default Screen 1
    await Screen.create({
      theatreId: theatre._id,
      name: 'Hall 1 • IMAX Laser',
      format: body.formats?.[0] || 'IMAX',
      rows: 10,
      cols: 14,
      totalSeats: 140,
    });
    res.status(201).json({ success: true, message: 'Theatre created.', theatre });
  } catch (err) {
    next(err);
  }
};

exports.updateTheatre = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.amenities === 'string') {
      body.amenities = body.amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (typeof body.formats === 'string') {
      body.formats = body.formats.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const theatre = await Theatre.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    if (!theatre) return res.status(404).json({ success: false, message: 'Theatre not found.' });
    res.json({ success: true, message: 'Theatre updated.', theatre });
  } catch (err) {
    next(err);
  }
};

exports.deleteTheatre = async (req, res, next) => {
  try {
    const theatre = await Theatre.findByIdAndDelete(req.params.id);
    if (!theatre) return res.status(404).json({ success: false, message: 'Theatre not found.' });
    await Screen.deleteMany({ theatreId: theatre._id });
    await Show.deleteMany({ theatreId: theatre._id });
    res.json({ success: true, message: 'Theatre removed.' });
  } catch (err) {
    next(err);
  }
};
