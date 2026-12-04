const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error(
      'Unable to reach the StuWork API server. Please ensure the backend is running on port 5000.'
    )
  }

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }

  return data
}

export function registerStudentApi(payload) {
  return apiRequest('/auth/register/student', {
    method: 'POST',
    body: payload,
  })
}

export function registerOrganiserApi(payload) {
  return apiRequest('/auth/register/organiser', {
    method: 'POST',
    body: payload,
  })
}

export function loginApi(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export function logoutApi(token) {
  return apiRequest('/auth/logout', {
    method: 'POST',
    token,
  })
}

export function getMeApi(token) {
  return apiRequest('/auth/me', {
    method: 'GET',
    token,
  })
}

export function updateProfileApi(token, payload) {
  return apiRequest('/auth/profile', {
    method: 'PATCH',
    token,
    body: payload,
  })
}

export function forgotPasswordApi(payload) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: payload,
  })
}

export function resetPasswordApi(payload) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: payload,
  })
}
