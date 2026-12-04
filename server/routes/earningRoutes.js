const express = require('express')
const {
  getOrganiserPayments,
  getStudentEarnings,
  updateOrganiserPaymentStatus,
} = require('../controllers/earningController')
const { authorizeRoles, protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/student', protect, authorizeRoles('student'), getStudentEarnings)
router.get('/organiser', protect, authorizeRoles('organiser'), getOrganiserPayments)
router.patch(
  '/organiser/:paymentId/status',
  protect,
  authorizeRoles('organiser'),
  updateOrganiserPaymentStatus
)

module.exports = router
