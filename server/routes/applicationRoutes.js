const express = require('express')
const {
  applyToJob,
  decideApplication,
  listOrganiserApplications,
  listStudentApplications,
  updateAttendance,
  withdrawApplication,
} = require('../controllers/applicationController')
const { authorizeRoles, protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/', protect, authorizeRoles('student'), applyToJob)
router.get('/student', protect, authorizeRoles('student'), listStudentApplications)
router.patch('/:applicationId/withdraw', protect, authorizeRoles('student'), withdrawApplication)

router.get('/organiser', protect, authorizeRoles('organiser'), listOrganiserApplications)
router.patch('/:applicationId/decision', protect, authorizeRoles('organiser'), decideApplication)
router.patch('/:applicationId/attendance', protect, authorizeRoles('organiser'), updateAttendance)

module.exports = router
