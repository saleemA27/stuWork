const express = require('express')
const rateLimit = require('express-rate-limit')
const { getJobRecommendations } = require('../controllers/recommendationController')
const { authorizeRoles, protect } = require('../middleware/authMiddleware')

const router = express.Router()

const recommendationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many recommendation requests. Please try again shortly.',
  },
})

router.get('/', protect, authorizeRoles('student'), recommendationLimiter, getJobRecommendations)

module.exports = router
