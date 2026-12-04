const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name must be at most 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['student', 'organiser'],
        message: 'Role must be either student or organiser',
      },
      required: [true, 'Role is required'],
      immutable: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    profile: {
      college: { type: String, trim: true, default: '' },
      course: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: 'Bengaluru' },
      area: { type: String, trim: true, default: '' },
      skills: { type: [String], default: [] },
      availability: { type: String, trim: true, default: '' },
      experience: { type: String, trim: true, default: '' },
      avatar: { type: String, trim: true, default: '' },
      organisationName: { type: String, trim: true, default: '' },
      category: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      logo: { type: String, trim: true, default: '' },
      verified: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password
        delete ret.resetPasswordTokenHash
        delete ret.resetPasswordExpiresAt
        delete ret.__v
        return ret
      },
    },
  }
)

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model('User', userSchema)

module.exports = User
