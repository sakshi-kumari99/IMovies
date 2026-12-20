const Movie = require('../models/Movie');
const Show = require('../models/Show');

exports.getMovies = async (req, res, next) => {
  try {
    const { search, genre, language, status, minRating, city, featured, trending, recommended, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { director: { $regex: search, $options: 'i' } },
        { genres: { $regex: search, $options: 'i' } },
      ];
    }
    if (genre && genre !== 'All') filter.genres = { $in: [genre] };
    if (language && language !== 'All') filter.languages = { $in: [language] };
    if (status && status !== 'all') filter.status = status;
    if (minRating) filter.imdbRating = { $gte: Number(minRating) };
    if (city && city !== 'All') filter.cities = { $in: [city] };
    if (featured === 'true') filter.featured = true;
    if (trending === 'true') filter.trending = true;
    if (recommended === 'true') filter.recommended = true;

    let sortObj = { featured: -1, trending: -1, imdbRating: -1, releaseDate: -1 };
    if (sort === 'rating') sortObj = { imdbRating: -1 };
    if (sort === 'newest') sortObj = { releaseDate: -1 };
    if (sort === 'title') sortObj = { title: 1 };

    const movies = await Movie.find(filter).sort(sortObj);
    res.json({ success: true, count: movies.length, movies });
  } catch (err) {
    next(err);
  }
};

exports.getMovieMeta = async (_req, res, next) => {
  try {
    const [genres, languages, cities] = await Promise.all([
      Movie.distinct('genres'),
      Movie.distinct('languages'),
      Movie.distinct('cities'),
    ]);
    res.json({
      success: true,
      genres: genres.sort(),
      languages: languages.sort(),
      cities: cities.sort(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMovieByIdOrSlug = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const movie = await Movie.findOne(isObjectId ? { _id: id } : { slug: id });
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }
    res.json({ success: true, movie });
  } catch (err) {
    next(err);
  }
};

exports.createMovie = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.genres === 'string') body.genres = body.genres.split(',').map((s) => s.trim()).filter(Boolean);
    if (typeof body.languages === 'string') body.languages = body.languages.split(',').map((s) => s.trim()).filter(Boolean);
    if (typeof body.formats === 'string') body.formats = body.formats.split(',').map((s) => s.trim()).filter(Boolean);
    if (typeof body.cities === 'string') body.cities = body.cities.split(',').map((s) => s.trim()).filter(Boolean);
    if (typeof body.writers === 'string') body.writers = body.writers.split(',').map((s) => s.trim()).filter(Boolean);
    if (typeof body.cast === 'string') {
      try {
        body.cast = JSON.parse(body.cast);
      } catch {
        body.cast = body.cast.split(',').map((name) => ({ name: name.trim(), role: 'Cast' })).filter((c) => c.name);
      }
    }

    if (req.files?.poster?.[0]) {
      body.posterUrl = `/uploads/${req.files.poster[0].filename}`;
    }
    if (req.files?.banner?.[0]) {
      body.bannerUrl = `/uploads/${req.files.banner[0].filename}`;
    }

    const movie = await Movie.create(body);
    res.status(201).json({ success: true, message: 'Movie added successfully.', movie });
  } catch (err) {
    next(err);
  }
};

exports.updateMovie = async (req, res, next) => {
  try {
    const body = { ...req.body };
    ['genres', 'languages', 'formats', 'cities', 'writers'].forEach((k) => {
      if (typeof body[k] === 'string') {
        body[k] = body[k].split(',').map((s) => s.trim()).filter(Boolean);
      }
    });
    if (typeof body.cast === 'string') {
      try {
        body.cast = JSON.parse(body.cast);
      } catch {
        body.cast = body.cast.split(',').map((name) => ({ name: name.trim(), role: 'Cast' })).filter((c) => c.name);
      }
    }
    if (req.files?.poster?.[0]) {
      body.posterUrl = `/uploads/${req.files.poster[0].filename}`;
    }
    if (req.files?.banner?.[0]) {
      body.bannerUrl = `/uploads/${req.files.banner[0].filename}`;
    }

    const movie = await Movie.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }
    res.json({ success: true, message: 'Movie updated successfully.', movie });
  } catch (err) {
    next(err);
  }
};

exports.deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }
    await Show.deleteMany({ movieId: movie._id });
    res.json({ success: true, message: 'Movie and associated shows deleted.' });
  } catch (err) {
    next(err);
  }
};
