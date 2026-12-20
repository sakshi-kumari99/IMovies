const router = require('express').Router();
const {
  getMovies,
  getMovieMeta,
  getMovieByIdOrSlug,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movieController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getMovies);
router.get('/meta', getMovieMeta);
router.get('/:id', getMovieByIdOrSlug);

router.post(
  '/',
  protect,
  adminOnly,
  upload.fields([{ name: 'poster', maxCount: 1 }, { name: 'banner', maxCount: 1 }]),
  createMovie
);
router.put(
  '/:id',
  protect,
  adminOnly,
  upload.fields([{ name: 'poster', maxCount: 1 }, { name: 'banner', maxCount: 1 }]),
  updateMovie
);
router.delete('/:id', protect, adminOnly, deleteMovie);

module.exports = router;
