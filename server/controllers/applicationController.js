const Application = require('../models/Application')
const Job = require('../models/Job')

function formatApplication(appDoc, { includeStudentContact = false } = {}) {
  const a = appDoc.toObject ? appDoc.toObject() : appDoc
  const job = a.jobId && typeof a.jobId === 'object' ? a.jobId : null
  const student = a.studentId && typeof a.studentId === 'object' ? a.studentId : null

  return {
    id: a._id.toString(),
    jobId: job ? job._id.toString() : String(a.jobId),
    studentId: student ? student._id.toString() : String(a.studentId),
    organiserId:
      typeof a.organiserId === 'object' && a.organiserId?._id
        ? a.organiserId._id.toString()
        : String(a.organiserId),
    status: a.status,
    attendanceStatus: a.attendanceStatus,
    note: a.note || '',
    payoutAmount: Number(a.payoutAmount) || (job ? Number(job.payment) || 0 : 0),
    completedAt: a.completedAt,
    appliedAt: a.createdAt,
    updatedAt: a.updatedAt,
    job: job
      ? {
          id: job._id.toString(),
          title: job.title,
          organiserName: job.organiserName,
          area: job.area,
          city: job.city,
          location: job.location,
          date: job.date,
          duration: job.duration,
          startTime: job.startTime,
          endTime: job.endTime,
          payment: job.payment,
          status: job.status,
          contactInfo: a.status === 'Approved' || a.status === 'Completed' ? job.contactInfo : '',
        }
      : null,
    student: student
      ? {
          id: student._id.toString(),
          name: student.fullName,
          college: student.profile?.college || '',
          course: student.profile?.course || '',
          skills: student.profile?.skills || [],
          experience: student.profile?.experience || '',
          city: student.profile?.city || '',
          area: student.profile?.area || '',
          rating: 5.0,
          completedShifts: 0,
          phone: includeStudentContact ? student.phone || '' : '',
          email: includeStudentContact ? student.email || '' : '',
        }
      : null,
  }
}

async function applyToJob(req, res, next) {
  try {
    const { jobId, note = '' } = req.body || {}
    if (!jobId) {
      return res.status(400).json({ status: 'error', message: 'Job ID is required.' })
    }

    const job = await Job.findById(jobId)
    if (!job || job.status !== 'active') {
      return res.status(400).json({
        status: 'error',
        message: 'This job is no longer accepting applications.',
      })
    }

    const existing = await Application.findOne({ jobId: job._id, studentId: req.user._id })
    if (existing && existing.status !== 'Cancelled') {
      return res.status(409).json({
        status: 'error',
        message: 'You have already applied for this shift.',
      })
    }

    let app
    if (existing && existing.status === 'Cancelled') {
      existing.status = 'Pending'
      existing.attendanceStatus = 'Scheduled'
      existing.note = String(note).trim()
      existing.payoutAmount = Number(job.payment) || 0
      app = await existing.save()
    } else {
      app = await Application.create({
        jobId: job._id,
        studentId: req.user._id,
        organiserId: job.organiserId,
        status: 'Pending',
        attendanceStatus: 'Scheduled',
        note: String(note).trim(),
        payoutAmount: Number(job.payment) || 0,
      })
    }

    return res.status(201).json({
      status: 'ok',
      message: 'Application submitted successfully.',
      application: formatApplication(app),
    })
  } catch (error) {
    return next(error)
  }
}

async function listStudentApplications(req, res, next) {
  try {
    const apps = await Application.find({ studentId: req.user._id })
      .populate('jobId')
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      status: 'ok',
      applications: apps.filter((a) => a.jobId).map((a) => formatApplication(a)),
    })
  } catch (error) {
    return next(error)
  }
}

async function withdrawApplication(req, res, next) {
  try {
    const app = await Application.findOne({
      _id: req.params.applicationId,
      studentId: req.user._id,
    })
    if (!app) {
      return res.status(404).json({ status: 'error', message: 'Application not found.' })
    }
    if (app.status !== 'Pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Only pending applications can be withdrawn.',
      })
    }

    app.status = 'Cancelled'
    await app.save()

    return res.status(200).json({
      status: 'ok',
      message: 'Application withdrawn.',
      application: formatApplication(app),
    })
  } catch (error) {
    return next(error)
  }
}

async function listOrganiserApplications(req, res, next) {
  try {
    const apps = await Application.find({ organiserId: req.user._id })
      .populate('jobId')
      .populate('studentId', 'fullName email phone profile')
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      status: 'ok',
      applications: apps
        .filter((a) => a.jobId && a.studentId)
        .map((a) =>
          formatApplication(a, {
            includeStudentContact: a.status === 'Approved' || a.status === 'Completed',
          })
        ),
    })
  } catch (error) {
    return next(error)
  }
}

async function decideApplication(req, res, next) {
  try {
    const decision = req.body?.decision
    if (decision !== 'Approved' && decision !== 'Rejected') {
      return res.status(400).json({
        status: 'error',
        message: 'Decision must be Approved or Rejected.',
      })
    }

    const app = await Application.findOne({
      _id: req.params.applicationId,
      organiserId: req.user._id,
    })
    if (!app) {
      return res.status(404).json({ status: 'error', message: 'Application not found.' })
    }
    if (app.status !== 'Pending') {
      return res.status(400).json({
        status: 'error',
        message: `Cannot change application from ${app.status} to ${decision}.`,
      })
    }

    app.status = decision
    await app.save()

    return res.status(200).json({
      status: 'ok',
      message: `Application ${decision.toLowerCase()}.`,
      application: formatApplication(app),
    })
  } catch (error) {
    return next(error)
  }
}

async function updateAttendance(req, res, next) {
  try {
    const attendanceStatus = req.body?.attendanceStatus
    if (!['Scheduled', 'Present', 'Absent'].includes(attendanceStatus)) {
      return res.status(400).json({ status: 'error', message: 'Invalid attendance status.' })
    }

    const app = await Application.findOne({
      _id: req.params.applicationId,
      organiserId: req.user._id,
    })
    if (!app) {
      return res.status(404).json({ status: 'error', message: 'Application not found.' })
    }

    app.attendanceStatus = attendanceStatus
    await app.save()

    return res.status(200).json({
      status: 'ok',
      message: 'Attendance updated.',
      application: formatApplication(app),
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  applyToJob,
  listStudentApplications,
  withdrawApplication,
  listOrganiserApplications,
  decideApplication,
  updateAttendance,
}
