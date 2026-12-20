const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema(
  {
    theatreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby Cinema', 'VIP Lounge'],
      default: 'IMAX',
    },
    soundSystem: {
      type: String,
      default: 'Dolby Atmos',
    },
    rows: {
      type: Number,
      default: 10,
      min: 4,
      max: 16,
    },
    cols: {
      type: Number,
      default: 14,
      min: 6,
      max: 24,
    },
    vipRows: {
      type: [String],
      default: ['I', 'J'],
    },
    premiumRows: {
      type: [String],
      default: ['F', 'G', 'H'],
    },
    totalSeats: {
      type: Number,
      default: 120,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Screen', screenSchema);
