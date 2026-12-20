const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    landmark: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '/images/theatre-imax.png',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4.6,
    },
    amenities: {
      type: [String],
      default: ['Dolby Atmos', 'IMAX Laser', 'Recliner Seats', 'Gourmet F&B', 'Parking'],
    },
    formats: {
      type: [String],
      default: ['2D', '3D', 'IMAX'],
    },
    totalScreens: {
      type: Number,
      default: 3,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

theatreSchema.index({ city: 1, name: 1 });

module.exports = mongoose.model('Theatre', theatreSchema);
