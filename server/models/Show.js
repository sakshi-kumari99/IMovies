const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
      index: true,
    },
    theatreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true,
      index: true,
    },
    screenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: true,
    },
    city: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    time: {
      type: String, // e.g., "07:30 PM"
      required: true,
    },
    language: {
      type: String,
      default: 'English',
    },
    format: {
      type: String,
      default: 'IMAX',
    },
    pricing: {
      standard: { type: Number, default: 240 },
      premium: { type: Number, default: 360 },
      vip: { type: Number, default: 580 },
    },
    totalSeats: {
      type: Number,
      default: 120,
    },
    bookedSeatsCount: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

showSchema.index({ movieId: 1, city: 1, date: 1 });
showSchema.index({ theatreId: 1, date: 1 });

module.exports = mongoose.model('Show', showSchema);
