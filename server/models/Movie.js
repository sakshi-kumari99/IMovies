const mongoose = require('mongoose');

const castMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, default: 'Actor' },
  },
  { _id: false }
);

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      maxlength: 180,
    },
    description: {
      type: String,
      required: [true, 'Movie description is required'],
    },
    posterUrl: {
      type: String,
      required: [true, 'Poster URL is required'],
    },
    bannerUrl: {
      type: String,
      default: '',
    },
    trailerUrl: {
      type: String,
      default: '',
    },
    genres: {
      type: [String],
      default: [],
      index: true,
    },
    languages: {
      type: [String],
      default: ['English'],
      index: true,
    },
    formats: {
      type: [String],
      default: ['2D'],
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 30,
      max: 400,
    },
    releaseDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['now_showing', 'upcoming', 'ended'],
      default: 'now_showing',
      index: true,
    },
    ageRating: {
      type: String,
      default: 'UA 13+',
    },
    imdbRating: {
      type: Number,
      min: 0,
      max: 10,
      default: 7.5,
    },
    userRatingAvg: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    votesCount: {
      type: Number,
      default: 0,
    },
    director: {
      type: String,
      default: 'TBA',
    },
    writers: {
      type: [String],
      default: [],
    },
    cast: {
      type: [castMemberSchema],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    trending: {
      type: Boolean,
      default: false,
      index: true,
    },
    recommended: {
      type: Boolean,
      default: false,
    },
    cities: {
      type: [String],
      default: ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'],
    },
    promoText: {
      type: String,
      default: 'Get up to 20% off with code IMOVIES20',
    },
  },
  { timestamps: true }
);

movieSchema.index({ title: 'text', description: 'text', director: 'text' });

movieSchema.pre('validate', function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  if (!this.bannerUrl) {
    this.bannerUrl = this.posterUrl;
  }
  next();
});

module.exports = mongoose.model('Movie', movieSchema);
