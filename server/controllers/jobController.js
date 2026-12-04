const Application = require('../models/Application')
const Earning = require('../models/Earning')
const Job = require('../models/Job')
const { invalidateRecommendationCache } = require('../utils/geminiService')

const ALLOWED_JOB_STATUSES = [
  'active',
  'paused',
  'closed',
  'draft',
  'ongoing',
  'completed',
  'cancelled',
]

function formatJob(jobDoc, approvedCount = 0, applicationCount = 0) {
  const j = jobDoc.toObject ? jobDoc.toObject() : jobDoc
  return {
    id: j._id.toString(),
    _id: j._id.toString(),
    organiserId:
      typeof j.organiserId === 'object' && j.organiserId?._id
        ? j.organiserId._id.toString()
        : String(j.organiserId),
    organiserName: j.organiserName,
    organiserVerified: Boolean(j.organiserVerified),
    title: j.title,
    category: j.category,
    description: j.description,
    location: j.location,
    city: j.city,
    area: j.area,
    distanceKm: j.distanceKm ?? 3.0,
    mapLink: j.mapLink || '',
    date: j.date,
    duration: j.duration,
    startTime: j.startTime,
    endTime: j.endTime,
    payment: Number(j.payment) || 0,
    vacancies: Number(j.vacancies) || 1,
    skills: Array.isArray(j.skills) ? j.skills : [],
    instructions: j.instructions || '',
    contactInfo: j.contactInfo || '',
    status: j.status,
    approvedCount,
    applicationCount,
    createdAt: j.createdAt,
    updatedAt: j.updatedAt,
  }
}

async function listPublicJobs(req, res, next) {
  try {
    const jobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 }).lean()
    const jobIds = jobs.map((j) => j._id)
    const apps =
      jobIds.length > 0
        ? await Application.find({ jobId: { $in: jobIds } })
            .select('jobId status')
            .lean()
        : []

    const counts = new Map()
    for (const a of apps) {
      const k = a.jobId.toString()
      const curr = counts.get(k) || { approved: 0, total: 0 }
      curr.total += 1
      if (a.status === 'Approved' || a.status === 'Completed') {
        curr.approved += 1
      }
      counts.set(k, curr)
    }

    return res.status(200).json({
      status: 'ok',
      jobs: jobs.map((j) => {
        const c = counts.get(j._id.toString()) || { approved: 0, total: 0 }
        return formatJob(j, c.approved, c.total)
      }),
    })
  } catch (error) {
    return next(error)
  }
}

async function getJobById(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId).lean()
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found.' })
    }
    const approvedCount = await Application.countDocuments({
      jobId: job._id,
      status: { $in: ['Approved', 'Completed'] },
    })
    const applicationCount = await Application.countDocuments({ jobId: job._id })
    return res.status(200).json({
      status: 'ok',
      job: formatJob(job, approvedCount, applicationCount),
    })
  } catch (error) {
    return next(error)
  }
}

async function listMyPostedJobs(req, res, next) {
  try {
    const jobs = await Job.find({ organiserId: req.user._id })
      .sort({ createdAt: -1 })
      .lean()
    const jobIds = jobs.map((j) => j._id)
    const apps =
      jobIds.length > 0
        ? await Application.find({ jobId: { $in: jobIds } })
            .select('jobId status')
            .lean()
        : []

    const counts = new Map()
    for (const a of apps) {
      const k = a.jobId.toString()
      const curr = counts.get(k) || { approved: 0, total: 0 }
      curr.total += 1
      if (a.status === 'Approved' || a.status === 'Completed') {
        curr.approved += 1
      }
      counts.set(k, curr)
    }

    return res.status(200).json({
      status: 'ok',
      jobs: jobs.map((j) => {
        const c = counts.get(j._id.toString()) || { approved: 0, total: 0 }
        return formatJob(j, c.approved, c.total)
      }),
    })
  } catch (error) {
    return next(error)
  }
}

async function createJob(req, res, next) {
  try {
    const body = req.body || {}
    const status = body.isDraft || body.status === 'draft' ? 'draft' : 'active'

    const job = await Job.create({
      organiserId: req.user._id,
      organiserName:
        String(body.organiserName || req.user.profile?.organisationName || req.user.fullName).trim(),
      organiserVerified: Boolean(req.user.profile?.verified),
      title: String(body.title || '').trim(),
      category: String(body.category || 'Event Staffing').trim(),
      description: String(body.description || 'Temporary student shift.').trim(),
      location: String(body.location || body.area || body.city || 'Bengaluru').trim(),
      city: String(body.city || 'Bengaluru').trim(),
      area: String(body.area || 'Central').trim(),
      distanceKm: Number(body.distanceKm) || 3.0,
      mapLink: String(body.mapLink || '').trim(),
      date: String(body.date || new Date().toISOString().slice(0, 10)),
      duration: String(body.duration || '1 Day').trim(),
      startTime: String(body.startTime || '10:00').trim(),
      endTime: String(body.endTime || '18:00').trim(),
      payment: Number(body.payment) || 0,
      vacancies: Math.max(1, Number(body.vacancies) || 1),
      skills: Array.isArray(body.skills) && body.skills.length > 0 ? body.skills : ['Punctuality'],
      instructions: String(body.instructions || '').trim(),
      contactInfo: String(body.contactInfo || req.user.phone || '').trim(),
      status,
    })

    invalidateRecommendationCache()

    return res.status(201).json({
      status: 'ok',
      message: status === 'draft' ? 'Draft saved.' : 'Job published successfully.',
      job: formatJob(job, 0, 0),
    })
  } catch (error) {
    return next(error)
  }
}

async function updateJob(req, res, next) {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, organiserId: req.user._id })
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found.' })
    }

    const editableFields = [
      'title',
      'category',
      'organiserName',
      'description',
      'location',
      'city',
      'area',
      'mapLink',
      'date',
      'duration',
      'startTime',
      'endTime',
      'payment',
      'vacancies',
      'skills',
      'instructions',
      'contactInfo',
    ]

    for (const field of editableFields) {
      if (req.body?.[field] !== undefined) {
        job[field] = req.body[field]
      }
    }

    if (req.body?.status && ALLOWED_JOB_STATUSES.includes(req.body.status)) {
      job.status = req.body.status
    }

    await job.save()
    invalidateRecommendationCache()

    return res.status(200).json({
      status: 'ok',
      message: 'Job updated successfully.',
      job: formatJob(job),
    })
  } catch (error) {
    return next(error)
  }
}

async function updateJobStatus(req, res, next) {
  try {
    const nextStatus = req.body?.status
    if (!ALLOWED_JOB_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ status: 'error', message: 'Invalid job status.' })
    }

    const job = await Job.findOne({ _id: req.params.jobId, organiserId: req.user._id })
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found.' })
    }

    job.status = nextStatus
    await job.save()

    if (nextStatus === 'cancelled') {
      await Application.updateMany(
        { jobId: job._id, status: { $in: ['Pending', 'Approved'] } },
        { $set: { status: 'Cancelled' } }
      )
    }

    if (nextStatus === 'completed') {
      const completedAt = new Date()
      const approvedApps = await Application.find({
        jobId: job._id,
        status: 'Approved',
      })

      for (const app of approvedApps) {
        app.status = 'Completed'
        if (app.attendanceStatus !== 'Absent') {
          app.attendanceStatus = 'Present'
        }
        app.completedAt = completedAt
        app.payoutAmount = Number(job.payment) || 0
        await app.save()

        // Upsert keyed by unique applicationId so duplicate completions never create duplicate earnings
        await Earning.updateOne(
          { applicationId: app._id },
          {
            $setOnInsert: {
              applicationId: app._id,
              jobId: job._id,
              studentId: app.studentId,
              organiserId: job.organiserId,
              jobTitle: job.title,
              organiserName: job.organiserName,
              amount: Number(job.payment) || 0,
              completedAt,
              status: 'Paid',
              method: 'Shift Completion Ledger',
            },
          },
          { upsert: true }
        )
      }
    }

    invalidateRecommendationCache()

    return res.status(200).json({
      status: 'ok',
      message: `Job status updated to ${nextStatus}.`,
      job: formatJob(job),
    })
  } catch (error) {
    return next(error)
  }
}

async function deleteJob(req, res, next) {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.jobId,
      organiserId: req.user._id,
    })
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found.' })
    }

    await Application.deleteMany({
      jobId: job._id,
      status: { $ne: 'Completed' },
    })

    invalidateRecommendationCache()

    return res.status(200).json({
      status: 'ok',
      message: 'Job deleted successfully.',
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  listPublicJobs,
  getJobById,
  listMyPostedJobs,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
}
