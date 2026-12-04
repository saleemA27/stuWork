const Application = require('../models/Application')
const Earning = require('../models/Earning')

function buildSixMonthChart(earnings = []) {
  const now = new Date()
  const buckets = []

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-IN', { month: 'short' })
    buckets.push({ key, label, amount: 0 })
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]))
  for (const item of earnings) {
    const dt = new Date(item.completedAt)
    if (Number.isNaN(dt.getTime())) continue
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
    const target = bucketMap.get(key)
    if (target) {
      target.amount += Number(item.amount) || 0
    }
  }

  return buckets.map(({ label, amount }) => ({ label, amount }))
}

async function getStudentEarnings(req, res, next) {
  try {
    // Strictly query ONLY completed earnings belonging to req.user._id
    const earnings = await Earning.find({ studentId: req.user._id })
      .sort({ completedAt: -1 })
      .lean()

    // Approved (upcoming/ongoing) applications represent pending scheduled payouts — NOT counted in earned totals
    const approvedApps = await Application.find({
      studentId: req.user._id,
      status: 'Approved',
    })
      .populate('jobId', 'title organiserName date payment')
      .lean()

    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth()

    const totalEarnings = earnings.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
    const currentMonthEarnings = earnings
      .filter((e) => {
        const dt = new Date(e.completedAt)
        return (
          !Number.isNaN(dt.getTime()) &&
          dt.getFullYear() === currentYear &&
          dt.getMonth() === currentMonth
        )
      })
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)

    const pendingShifts = approvedApps
      .filter((a) => a.jobId)
      .map((a) => ({
        id: `pending-${a._id.toString()}`,
        jobId: a.jobId._id.toString(),
        jobTitle: a.jobId.title,
        organiserName: a.jobId.organiserName,
        amount: Number(a.jobId.payment) || 0,
        date: a.jobId.date,
        status: 'Pending',
        method: 'Scheduled post-shift',
      }))

    const pendingPaymentsTotal = pendingShifts.reduce((sum, s) => sum + s.amount, 0)

    const paidHistory = earnings.map((e) => ({
      id: e._id.toString(),
      jobId: e.jobId.toString(),
      jobTitle: e.jobTitle,
      organiserName: e.organiserName,
      amount: Number(e.amount) || 0,
      date: e.completedAt,
      status: e.status || 'Paid',
      method: e.method || 'Shift Completion Ledger',
    }))

    const monthlyChart = buildSixMonthChart(earnings)

    return res.status(200).json({
      status: 'ok',
      totalEarnings,
      currentMonthEarnings,
      completedJobsCount: earnings.length,
      pendingPaymentsTotal,
      pendingCount: pendingShifts.length,
      monthlyChart,
      history: [...paidHistory, ...pendingShifts],
    })
  } catch (error) {
    return next(error)
  }
}

async function getOrganiserPayments(req, res, next) {
  try {
    const earnings = await Earning.find({ organiserId: req.user._id })
      .populate('studentId', 'fullName')
      .sort({ completedAt: -1 })
      .lean()

    const approvedApps = await Application.find({
      organiserId: req.user._id,
      status: 'Approved',
    })
      .populate('jobId', 'title date payment')
      .populate('studentId', 'fullName')
      .lean()

    const paidList = earnings.map((e) => ({
      id: e._id.toString(),
      organiserId: e.organiserId.toString(),
      jobId: e.jobId.toString(),
      jobTitle: e.jobTitle,
      studentName: e.studentId?.fullName || 'Student',
      amount: Number(e.amount) || 0,
      date: e.completedAt,
      status: e.status || 'Paid',
      canUpdateStatus: true,
      method: e.method || 'Shift Completion Ledger',
    }))

    const pendingList = approvedApps
      .filter((a) => a.jobId)
      .map((a) => ({
        id: `pending-${a._id.toString()}`,
        organiserId: a.organiserId.toString(),
        jobId: a.jobId._id.toString(),
        jobTitle: a.jobId.title,
        studentName: a.studentId?.fullName || 'Student',
        amount: Number(a.jobId.payment) || 0,
        date: a.jobId.date,
        status: 'Pending',
        canUpdateStatus: false,
        method: 'Scheduled post-shift',
      }))

    return res.status(200).json({
      status: 'ok',
      payments: [...paidList, ...pendingList],
    })
  } catch (error) {
    return next(error)
  }
}

async function updateOrganiserPaymentStatus(req, res, next) {
  try {
    const { paymentId } = req.params
    const nextStatus = req.body?.status

    if (!['Paid', 'Not Paid', 'Pending'].includes(nextStatus)) {
      return res.status(400).json({
        status: 'error',
        message: 'Payout status must be Paid, Not Paid, or Pending.',
      })
    }

    if (String(paymentId).startsWith('pending-')) {
      return res.status(400).json({
        status: 'error',
        message: 'Mark the shift as completed in Job Management before updating payout status.',
      })
    }

    const earning = await Earning.findOne({
      _id: paymentId,
      organiserId: req.user._id,
    })

    if (!earning) {
      return res.status(404).json({
        status: 'error',
        message: 'Payout record not found.',
      })
    }

    earning.status = nextStatus
    await earning.save()

    return res.status(200).json({
      status: 'ok',
      message: `Payout status updated to ${nextStatus}.`,
      payment: {
        id: earning._id.toString(),
        status: earning.status,
      },
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  getStudentEarnings,
  getOrganiserPayments,
  updateOrganiserPaymentStatus,
}
