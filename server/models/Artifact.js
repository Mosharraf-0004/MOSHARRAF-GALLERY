const mongoose = require('mongoose');

const CATEGORIES = [
  'Science',
  'Politics',
  'Culture',
  'Islamic History',
  'Indian History',
  'Nature',
];

const artifactSchema = new mongoose.Schema(
  {
    artifactId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Artifact title is required'],
      trim: true,
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    yearLabel: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret.artifactId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Artifact = mongoose.model('Artifact', artifactSchema);

module.exports = { Artifact, CATEGORIES };
