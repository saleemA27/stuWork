const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export async function getAiRecommendationsApi(token, { refresh = false } = {}) {
  const query = refresh ? '?refresh=true' : ''
  const response = await fetch(`${API_BASE_URL}/recommendations${query}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    throw new Error(data?.message || `Unable to load recommendations (${response.status})`)
  }

  return data
}
