const mongoose = require('mongoose')

const earningSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      unique: true,
    },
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
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    organiserName: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    completedAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Paid', 'Not Paid', 'Pending'],
      default: 'Paid',
    },
    method: {
      type: String,
      default: 'Shift Completion Ledger',
    },
  },
  {
    timestamps: true,
  }
)

const Earning = mongoose.model('Earning', earningSchema)

module.exports = Earning
