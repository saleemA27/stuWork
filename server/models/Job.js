const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema(
  {
    organiserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organiserName: {
      type: String,
      required: [true, 'Organisation name is required'],
      trim: true,
    },
    organiserVerified: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters'],
    },
    category: {
      type: String,
      required: [true, 'Job category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    distanceKm: {
      type: Number,
      default: 3.0,
    },
    mapLink: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: String,
      required: [true, 'Job date is required'],
    },
    duration: {
      type: String,
      required: [true, 'Job duration is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Starting time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'Ending time is required'],
    },
    payment: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [1, 'Payment must be greater than 0'],
    },
    vacancies: {
      type: Number,
      default: 1,
      min: [1, 'At least 1 vacancy is required'],
    },
    skills: {
      type: [String],
      default: [],
    },
    instructions: {
      type: String,
      default: '',
      trim: true,
    },
    contactInfo: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'closed', 'draft', 'ongoing', 'completed', 'cancelled'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

const Job = mongoose.model('Job', jobSchema)

module.exports = Job
