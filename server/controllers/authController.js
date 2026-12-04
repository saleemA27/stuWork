const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { getJwtSecret } = require('../middleware/authMiddleware')
const { isSmtpConfigured, sendPasswordResetEmail } = require('../utils/emailService')
const { invalidateRecommendationCache } = require('../utils/geminiService')

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000

function signAuthToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  )
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex')
}

function formatUserResponse(user) {
  return {
    id: user._id.toString(),
    profileId: user._id.toString(),
    fullName: user.fullName,
    name:
      user.role === 'organiser' && user.profile?.organisationName
        ? user.profile.organisationName
        : user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    profile: user.profile || {},
    createdAt: user.createdAt,
  }
}

async function registerWithRole(req, res, role) {
  const {
    fullName,
    email,
    password,
    phone = '',
    college = '',
    course = '',
    city = 'Bengaluru',
    area = '',
    organisationName = '',
    category = '',
    address = '',
    description = '',
  } = req.body || {}

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    return res.status(400).json({
      status: 'error',
      message: 'Full name must be at least 2 characters.',
    })
  }

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid email address.',
    })
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      status: 'error',
      message: 'Password must be at least 6 characters long.',
    })
  }

  const existing = await User.findOne({ email: normalizedEmail })
  if (existing) {
    return res.status(409).json({
      status: 'error',
      message: 'An account with this email already exists.',
    })
  }

  const profile =
    role === 'student'
      ? {
          college: String(college || '').trim(),
          course: String(course || '').trim(),
          city: String(city || 'Bengaluru').trim(),
          area: String(area || '').trim(),
          skills: ['Communication', 'Punctuality'],
        }
      : {
          organisationName: String(organisationName || fullName).trim(),
          category: String(category || 'Events & Hospitality').trim(),
          city: String(city || 'Bengaluru').trim(),
          area: String(area || '').trim(),
          address: String(address || '').trim(),
          description: String(description || '').trim(),
          verified: false,
        }

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    password,
    role,
    phone: String(phone || '').trim(),
    profile,
  })

  const token = signAuthToken(user)

  return res.status(201).json({
    status: 'ok',
    message: `${role === 'student' ? 'Student' : 'Organiser'} account created successfully.`,
    token,
    user: formatUserResponse(user),
  })
}

async function registerStudent(req, res, next) {
  try {
    return await registerWithRole(req, res, 'student')
  } catch (error) {
    return next(error)
  }
}

async function registerOrganiser(req, res, next) {
  try {
    return await registerWithRole(req, res, 'organiser')
  } catch (error) {
    return next(error)
  }
}

async function register(req, res, next) {
  try {
    const requestedRole = req.body?.role
    if (requestedRole !== 'student' && requestedRole !== 'organiser') {
      return res.status(400).json({
        status: 'error',
        message: 'Account role must be either "student" or "organiser".',
      })
    }
    return await registerWithRole(req, res, requestedRole)
  } catch (error) {
    return next(error)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {}
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (!EMAIL_REGEX.test(normalizedEmail) || typeof password !== 'string' || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid email address and password.',
      })
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password')
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      })
    }

    const passwordMatches = await user.comparePassword(password)
    if (!passwordMatches) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      })
    }

    const token = signAuthToken(user)

    return res.status(200).json({
      status: 'ok',
      message: 'Logged in successfully.',
      token,
      user: formatUserResponse(user),
    })
  } catch (error) {
    return next(error)
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {}
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid email address.',
      })
    }

    if (!isSmtpConfigured()) {
      console.error(
        '[Email] SMTP credentials are not configured in server/.env. Cannot send password reset email.'
      )
      return res.status(503).json({
        status: 'error',
        message:
          'Password reset email service is not configured yet. Please try again later.',
      })
    }

    const genericResponse = {
      status: 'ok',
      message:
        'If an account with that email exists, a password reset link has been sent.',
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return res.status(200).json(genericResponse)
    }

    const rawToken = crypto.randomBytes(32).toString('hex')
    user.resetPasswordTokenHash = hashResetToken(rawToken)
    user.resetPasswordExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS)
    await user.save({ validateBeforeSave: false })

    const frontendUrl = (
      process.env.FRONTEND_URL ||
      process.env.CLIENT_URL ||
      'http://localhost:5173'
    )
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '')

    const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`

    try {
      const result = await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetUrl,
      })

      if (!result?.sent || (Array.isArray(result.rejected) && result.rejected.length > 0)) {
        throw new Error('SMTP server did not accept recipient address.')
      }
    } catch (mailError) {
      user.resetPasswordTokenHash = null
      user.resetPasswordExpiresAt = null
      await user.save({ validateBeforeSave: false })

      console.error(`[Email] Failed to dispatch password reset email: ${mailError.message}`)
      return res.status(502).json({
        status: 'error',
        message: 'Unable to send password reset email right now. Please try again later.',
      })
    }

    return res.status(200).json(genericResponse)
  } catch (error) {
    return next(error)
  }
}

async function resetPassword(req, res, next) {
  try {
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : ''
    const password = req.body?.password ?? req.body?.newPassword
    const confirmPassword = req.body?.confirmPassword

    if (!token) {
      return res.status(400).json({
        status: 'error',
        message: 'Password reset token is required.',
      })
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'New password must be at least 6 characters long.',
      })
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
      return res.status(400).json({
        status: 'error',
        message: 'Passwords do not match.',
      })
    }

    const tokenHash = hashResetToken(token)
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+password +resetPasswordTokenHash +resetPasswordExpiresAt')

    if (!user) {
      return res.status(400).json({
        status: 'error',
        message:
          'Password reset link is invalid or has expired. Please request a new reset link.',
      })
    }

    user.password = password
    user.resetPasswordTokenHash = null
    user.resetPasswordExpiresAt = null
    user.tokenVersion = (user.tokenVersion || 0) + 1
    user.passwordChangedAt = new Date()

    await user.save()

    return res.status(200).json({
      status: 'ok',
      message: 'Password reset successful. Please sign in with your new password.',
    })
  } catch (error) {
    return next(error)
  }
}

function logout(req, res) {
  return res.status(200).json({
    status: 'ok',
    message: 'Logged out successfully.',
  })
}

function getMe(req, res) {
  return res.status(200).json({
    status: 'ok',
    user: formatUserResponse(req.user),
  })
}

async function updateProfile(req, res, next) {
  try {
    const allowedProfileKeys = [
      'college',
      'course',
      'city',
      'area',
      'skills',
      'availability',
      'experience',
      'avatar',
      'organisationName',
      'category',
      'description',
      'address',
      'logo',
    ]

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' })
    }

    if (typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2) {
      user.fullName = req.body.fullName.trim()
    }
    if (typeof req.body?.phone === 'string') {
      user.phone = req.body.phone.trim()
    }

    if (req.body?.profile && typeof req.body.profile === 'object') {
      allowedProfileKeys.forEach((key) => {
        if (req.body.profile[key] !== undefined) {
          user.profile[key] = req.body.profile[key]
        }
      })
    }

    // Explicitly never allow role changes from profile updates
    await user.save()
    invalidateRecommendationCache(user._id.toString())

    return res.status(200).json({
      status: 'ok',
      message: 'Profile updated successfully.',
      user: formatUserResponse(user),
    })
  } catch (error) {
    return next(error)
  }
}

function verifyRoleAccess(req, res) {
  return res.status(200).json({
    status: 'ok',
    message: `${req.user.role} access verified.`,
    role: req.user.role,
    userId: req.user._id.toString(),
  })
}

module.exports = {
  register,
  registerStudent,
  registerOrganiser,
  login,
  forgotPassword,
  resetPassword,
  logout,
  getMe,
  updateProfile,
  verifyRoleAccess,
}
