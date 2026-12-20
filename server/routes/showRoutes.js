const router = require('express').Router();
const {
  getShows,
  getShowById,
  getShowSeats,
  createShow,
  deleteShow,
  updateSeatStatusAdmin,
} = require('../controllers/showController');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');

router.get('/', getShows);
router.get('/:id', getShowById);
router.get('/:id/seats', optionalAuth, getShowSeats);
router.post('/', protect, adminOnly, createShow);
router.put('/seats/admin', protect, adminOnly, updateSeatStatusAdmin);
router.delete('/:id', protect, adminOnly, deleteShow);

module.exports = router;
