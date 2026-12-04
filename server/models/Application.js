const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organiserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    attendanceStatus: {
      type: String,
      enum: ['Scheduled', 'Present', 'Absent'],
      default: 'Scheduled',
    },
    note: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    payoutAmount: {
      type: Number,
      default: 0,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

applicationSchema.index({ jobId: 1, studentId: 1 }, { unique: true })

const Application = mongoose.model('Application', applicationSchema)

module.exports = Application
