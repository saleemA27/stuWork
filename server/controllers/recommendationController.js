const Job = require('../models/Job')
const { scoreJobsForStudent } = require('../utils/jobMatcher')
const { generateRecommendationExplanations } = require('../utils/geminiService')

async function getJobRecommendations(req, res, next) {
  try {
    const activeJobs = await Job.find({ status: 'active' })
      .populate('organiserId', 'role')
      .lean()

    // Only include genuine active jobs created by registered organiser accounts
    const genuineActiveJobs = activeJobs.filter(
      (job) => job.organiserId && job.organiserId.role === 'organiser'
    )

    if (genuineActiveJobs.length === 0) {
      return res.status(200).json({
        status: 'ok',
        aiPowered: false,
        notice: null,
        recommendations: [],
      })
    }

    const scored = scoreJobsForStudent(req.user, genuineActiveJobs).slice(0, 3)
    const refreshRequested = req.query.refresh === 'true'
    const { aiPowered, explanations, notice } = await generateRecommendationExplanations(
      req.user,
      scored,
      { skipCache: refreshRequested }
    )

    const recommendations = scored.map((item) => ({
      job: item.job,
      matchPercentage: item.matchPercentage,
      hourlyRate: item.hourlyRate,
      shiftHours: item.shiftHours,
      matchedSkills: item.matchedSkills,
      explanation: explanations.get(item.job.id) || '',
    }))

    return res.status(200).json({
      status: 'ok',
      aiPowered,
      notice,
      recommendations,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  getJobRecommendations,
}
