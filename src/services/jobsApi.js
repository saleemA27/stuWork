const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(endpoint, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  let data
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`)
  }
  return data
}

export function listPublicJobsApi() {
  return request('/jobs')
}

export function listOrganiserJobsApi(token) {
  return request('/jobs/organiser/mine', { token })
}

export function createJobApi(token, payload) {
  return request('/jobs', { method: 'POST', token, body: payload })
}

export function updateJobApi(token, jobId, payload) {
  return request(`/jobs/${jobId}`, { method: 'PATCH', token, body: payload })
}

export function updateJobStatusApi(token, jobId, status) {
  return request(`/jobs/${jobId}/status`, { method: 'PATCH', token, body: { status } })
}

export function deleteJobApi(token, jobId) {
  return request(`/jobs/${jobId}`, { method: 'DELETE', token })
}

export function applyToJobApi(token, jobId, note) {
  return request('/applications', { method: 'POST', token, body: { jobId, note } })
}

export function listStudentApplicationsApi(token) {
  return request('/applications/student', { token })
}

export function withdrawApplicationApi(token, applicationId) {
  return request(`/applications/${applicationId}/withdraw`, { method: 'PATCH', token })
}

export function listOrganiserApplicationsApi(token) {
  return request('/applications/organiser', { token })
}

export function decideApplicationApi(token, applicationId, decision) {
  return request(`/applications/${applicationId}/decision`, {
    method: 'PATCH',
    token,
    body: { decision },
  })
}

export function updateAttendanceApi(token, applicationId, attendanceStatus) {
  return request(`/applications/${applicationId}/attendance`, {
    method: 'PATCH',
    token,
    body: { attendanceStatus },
  })
}

export function getStudentEarningsApi(token) {
  return request('/earnings/student', { token })
}

export function getOrganiserPaymentsApi(token) {
  return request('/earnings/organiser', { token })
}

export function updateOrganiserPaymentStatusApi(token, paymentId, status) {
  return request(`/earnings/organiser/${paymentId}/status`, {
    method: 'PATCH',
    token,
    body: { status },
  })
}
