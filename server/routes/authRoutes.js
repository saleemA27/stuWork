const express = require('express')
const rateLimit = require('express-rate-limit')
const {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  registerOrganiser,
  registerStudent,
  resetPassword,
  updateProfile,
  verifyRoleAccess,
} = require('../controllers/authController')
const { authorizeRoles, protect } = require('../middleware/authMiddleware')

const router = express.Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
})

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many password reset requests. Please try again after 15 minutes.',
  },
})

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many password reset attempts. Please try again after 15 minutes.',
  },
})

router.post('/register', register)
router.post('/register/student', registerStudent)
router.post('/register/organiser', registerOrganiser)
router.post('/login', loginLimiter, login)
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword)
router.post('/reset-password', resetPasswordLimiter, resetPassword)
router.post('/logout', logout)

router.get('/me', protect, getMe)
router.patch('/profile', protect, updateProfile)

// Role-based access verification endpoints
router.get('/student-only', protect, authorizeRoles('student'), verifyRoleAccess)
router.get('/organiser-only', protect, authorizeRoles('organiser'), verifyRoleAccess)

module.exports = router
