const { buildFallbackExplanation } = require('./jobMatcher')

const CACHE_TTL_MS = 5 * 60 * 1000
const explanationCache = new Map()

function isGeminiConfigured() {
  const key = (process.env.GEMINI_API_KEY || '').trim()
  return Boolean(key && !key.startsWith('replace_') && !key.startsWith('<'))
}

function invalidateRecommendationCache(userId = null) {
  if (!userId) {
    explanationCache.clear()
    return
  }
  for (const key of explanationCache.keys()) {
    if (key.includes(`"id":"${userId}"`)) {
      explanationCache.delete(key)
    }
  }
}

function buildCacheKey(user, matches) {
  return JSON.stringify({
    id: user._id.toString(),
    skills: user.profile?.skills || [],
    city: user.profile?.city || '',
    area: user.profile?.area || '',
    availability: user.profile?.availability || '',
    jobs: matches.map(
      (m) =>
        `${m.job.id}:${m.matchPercentage}:${m.job.payment}:${m.job.duration}:${m.job.status}`
    ),
  })
}

async function generateRecommendationExplanations(user, topMatches = [], { skipCache = false } = {}) {
  if (topMatches.length === 0) {
    return { aiPowered: false, explanations: new Map(), notice: null }
  }

  const cacheKey = buildCacheKey(user, topMatches)
  if (!skipCache) {
    const cached = explanationCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
      return {
        aiPowered: cached.aiPowered,
        explanations: cached.explanations,
        notice: cached.notice,
      }
    }
  }

  const fallbackMap = new Map(
    topMatches.map((item) => [item.job.id, buildFallbackExplanation(item)])
  )

  if (!isGeminiConfigured()) {
    return {
      aiPowered: false,
      explanations: fallbackMap,
      notice:
        'GEMINI_API_KEY is not configured in server/.env. Showing calculated match reasons.',
    }
  }

  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim()
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY.trim())}`

  const promptPayload = {
    student: {
      city: user.profile?.city || 'Not specified',
      area: user.profile?.area || 'Not specified',
      skills: user.profile?.skills || [],
      availability: user.profile?.availability || 'Not specified',
      course: user.profile?.course || 'College student',
    },
    jobs: topMatches.map((m) => ({
      jobId: m.job.id,
      title: m.job.title,
      category: m.job.category,
      area: m.job.area,
      city: m.job.city,
      duration: m.job.duration,
      shiftHours: m.shiftHours,
      totalPayoutINR: m.job.payment,
      hourlyRateINR: m.hourlyRate,
      skills: m.job.skills,
      matchPercentage: m.matchPercentage,
      matchedSkills: m.matchedSkills,
    })),
  }

  const instruction = [
    'You are a concise career assistant for StuWork.',
    'For each job in the input JSON, write ONE short, natural sentence (max 24 words) explaining why this specific job matches the student (mentioning skills/location/availability or strong hourly/total payout when relevant).',
    'ONLY reference facts present in the provided student and job objects. Never invent job details or numbers.',
    'Return ONLY a valid JSON array of objects with exact keys: "jobId" and "explanation".',
    `Input: ${JSON.stringify(promptPayload)}`,
  ].join('\n')

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: instruction }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 320,
          responseMimeType: 'application/json',
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Gemini API returned ${response.status}`)
    }

    const result = await response.json()
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim()

    const parsed = JSON.parse(cleaned)
    if (!Array.isArray(parsed)) {
      throw new Error('Unexpected Gemini response format')
    }

    const explanations = new Map(fallbackMap)
    for (const entry of parsed) {
      if (entry?.jobId && typeof entry?.explanation === 'string' && entry.explanation.trim()) {
        explanations.set(String(entry.jobId), entry.explanation.trim())
      }
    }

    explanationCache.set(cacheKey, {
      aiPowered: true,
      explanations,
      notice: null,
      expiresAt: Date.now() + CACHE_TTL_MS,
    })

    return { aiPowered: true, explanations, notice: null }
  } catch (error) {
    console.warn(`[Gemini] Falling back to JS explanations: ${error.message}`)
    return {
      aiPowered: false,
      explanations: fallbackMap,
      notice: 'Fallback match reasons shown (Gemini AI temporarily unavailable).',
    }
  }
}

module.exports = {
  isGeminiConfigured,
  invalidateRecommendationCache,
  generateRecommendationExplanations,
}
