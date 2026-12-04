const express = require('express')
const {
  createJob,
  deleteJob,
  getJobById,
  listMyPostedJobs,
  listPublicJobs,
  updateJob,
  updateJobStatus,
} = require('../controllers/jobController')
const { authorizeRoles, protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/', listPublicJobs)
router.get('/organiser/mine', protect, authorizeRoles('organiser'), listMyPostedJobs)
router.get('/:jobId', getJobById)

router.post('/', protect, authorizeRoles('organiser'), createJob)
router.patch('/:jobId', protect, authorizeRoles('organiser'), updateJob)
router.patch('/:jobId/status', protect, authorizeRoles('organiser'), updateJobStatus)
router.delete('/:jobId', protect, authorizeRoles('organiser'), deleteJob)

module.exports = router
