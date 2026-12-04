function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2)
}

function isWeekendDate(dateStr = '') {
  if (!dateStr) return false
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return false
  const day = d.getDay()
  return day === 0 || day === 6
}

function calculateShiftHours(startTime = '', endTime = '', duration = '') {
  const durLower = String(duration).toLowerCase()
  const hourMatch = durLower.match(/(\d+(?:\.\d+)?)\s*hour/)
  if (hourMatch) {
    return Math.max(1, Number(hourMatch[1]))
  }

  const parseClock = (val) => {
    if (!val || !String(val).includes(':')) return null
    const [h, m] = String(val).split(':').map(Number)
    if (Number.isNaN(h)) return null
    return h + (Number.isNaN(m) ? 0 : m) / 60
  }

  const s = parseClock(startTime)
  const e = parseClock(endTime)
  let dailyHours = 8
  if (s !== null && e !== null) {
    dailyHours = e > s ? e - s : 24 - s + e
  }

  const dayMatch = durLower.match(/(\d+)\s*day/)
  if (dayMatch) {
    return Math.max(1, Math.round(dailyHours * Number(dayMatch[1]) * 10) / 10)
  }
  if (durLower.includes('weekend')) {
    return Math.max(1, Math.round(dailyHours * 2 * 10) / 10)
  }

  return Math.max(1, Math.round(dailyHours * 10) / 10)
}

/**
 * Deterministic JavaScript matching calculation between a MongoDB Student user
 * and genuine active MongoDB Job records, factoring skills, location,
 * availability, hourly payout, and total payout.
 */
function scoreJobsForStudent(user, jobs = []) {
  const profile = user?.profile || {}
  const studentSkills = Array.isArray(profile.skills) ? profile.skills : []
  const studentCity = String(profile.city || '').trim().toLowerCase()
  const studentArea = String(profile.area || '').trim().toLowerCase()
  const studentAvailability = String(profile.availability || '').trim().toLowerCase()
  const studentBackgroundTokens = new Set([
    ...tokenize(profile.course),
    ...tokenize(profile.experience),
    ...studentSkills.flatMap((s) => tokenize(s)),
  ])

  const scored = jobs.map((job) => {
    const jobSkills = Array.isArray(job.skills) ? job.skills : []
    const matchedSkills = []

    // 1. Skills & category overlap (up to 35 points)
    for (const reqSkill of jobSkills) {
      const reqLower = String(reqSkill).toLowerCase()
      const reqTokens = tokenize(reqLower)
      const directMatch = studentSkills.some(
        (s) => s.toLowerCase().includes(reqLower) || reqLower.includes(s.toLowerCase())
      )
      const tokenMatch = reqTokens.some((t) => studentBackgroundTokens.has(t))
      if (directMatch || tokenMatch) {
        matchedSkills.push(reqSkill)
      }
    }

    const catTokens = tokenize(job.category)
    const categoryBonus = catTokens.some((t) => studentBackgroundTokens.has(t)) ? 4 : 0
    const skillScore =
      jobSkills.length > 0
        ? Math.min(
            35,
            Math.round((matchedSkills.length / jobSkills.length) * 31) +
              (matchedSkills.length > 0 ? 4 : 5) +
              categoryBonus
          )
        : 18

    // 2. Location match (up to 25 points)
    const jobCity = String(job.city || '').trim().toLowerCase()
    const jobArea = String(job.area || '').trim().toLowerCase()
    let locationScore = 5
    let locationMatch = `${job.area}, ${job.city}`

    if (studentCity && jobCity === studentCity) {
      locationScore = 15
      locationMatch = `Same city (${job.city})`
      if (studentArea && (jobArea.includes(studentArea) || studentArea.includes(jobArea))) {
        locationScore = 25
        locationMatch = `Exact area match (${job.area})`
      } else if (Number(job.distanceKm) > 0 && Number(job.distanceKm) <= 5) {
        locationScore = 21
        locationMatch = `Nearby in ${job.city} (${job.distanceKm} km)`
      }
    } else if (!studentCity) {
      locationScore = 14
    }

    // 3. Availability & shift schedule match (up to 15 points)
    let availabilityScore = 9
    let availabilityMatch = `Fits ${job.duration} schedule`
    const weekendShift =
      isWeekendDate(job.date) ||
      String(job.category || '').toLowerCase().includes('weekend') ||
      String(job.duration || '').toLowerCase().includes('weekend')

    if (studentAvailability) {
      if (studentAvailability.includes('weekend') && weekendShift) {
        availabilityScore = 15
        availabilityMatch = 'Matches your weekend availability'
      } else if (studentAvailability.includes('flexible') || studentAvailability.includes('full')) {
        availabilityScore = 14
        availabilityMatch = 'Matches your flexible availability'
      } else if (
        studentAvailability.includes('evening') &&
        Number((job.endTime || '').split(':')[0]) >= 19
      ) {
        availabilityScore = 13
        availabilityMatch = 'Matches evening shift hours'
      } else if (studentAvailability.includes('weekend') && !weekendShift) {
        availabilityScore = 6
        availabilityMatch = `Weekday shift (${job.duration})`
      }
    }

    // 4. Payout efficiency: Hourly payout (up to 15 pts) + Total payout (up to 10 pts)
    const payment = Number(job.payment) || 0
    const shiftHours = calculateShiftHours(job.startTime, job.endTime, job.duration)
    const hourlyRate = Math.round(payment / shiftHours)

    let hourlyScore = 4
    if (hourlyRate >= 300) hourlyScore = 15
    else if (hourlyRate >= 200) hourlyScore = 13
    else if (hourlyRate >= 150) hourlyScore = 11
    else if (hourlyRate >= 100) hourlyScore = 8
    else if (hourlyRate >= 75) hourlyScore = 6

    let totalPayoutScore = 3
    if (payment >= 2000) totalPayoutScore = 10
    else if (payment >= 1200) totalPayoutScore = 8
    else if (payment >= 900) totalPayoutScore = 6
    else if (payment >= 600) totalPayoutScore = 4

    const rawTotal = skillScore + locationScore + availabilityScore + hourlyScore + totalPayoutScore
    const matchPercentage = Math.max(20, Math.min(99, rawTotal))

    return {
      job: {
        id: job._id.toString(),
        _id: job._id.toString(),
        organiserId:
          typeof job.organiserId === 'object' && job.organiserId?._id
            ? job.organiserId._id.toString()
            : String(job.organiserId),
        organiserName: job.organiserName,
        organiserVerified: Boolean(job.organiserVerified),
        title: job.title,
        category: job.category,
        description: job.description,
        location: job.location,
        city: job.city,
        area: job.area,
        distanceKm: job.distanceKm,
        mapLink: job.mapLink,
        date: job.date,
        duration: job.duration,
        startTime: job.startTime,
        endTime: job.endTime,
        payment,
        vacancies: job.vacancies,
        skills: jobSkills,
        instructions: job.instructions,
        contactInfo: job.contactInfo,
        status: job.status,
      },
      shiftHours,
      hourlyRate,
      matchPercentage,
      matchedSkills,
      locationMatch,
      availabilityMatch,
    }
  })

  return scored.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage
    }
    if (b.hourlyRate !== a.hourlyRate) {
      return b.hourlyRate - a.hourlyRate
    }
    return Number(b.job.payment || 0) - Number(a.job.payment || 0)
  })
}

function buildFallbackExplanation(item) {
  const parts = []
  if (item.matchedSkills.length > 0) {
    parts.push(`matches your ${item.matchedSkills.slice(0, 2).join(' & ')} skills`)
  }
  if (item.locationMatch) {
    parts.push(item.locationMatch.toLowerCase())
  }
  if (item.hourlyRate >= 150) {
    parts.push(`strong ₹${item.hourlyRate}/hr payout (${item.shiftHours}h shift)`)
  } else if (item.availabilityMatch) {
    parts.push(item.availabilityMatch.toLowerCase())
  }
  const text = parts.join(', ')
  return text
    ? `${text.charAt(0).toUpperCase()}${text.slice(1)}.`
    : `₹${item.job.payment} for ${item.shiftHours}h shift in ${item.job.area}.`
}

module.exports = {
  calculateShiftHours,
  scoreJobsForStudent,
  buildFallbackExplanation,
}
