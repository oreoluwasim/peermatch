const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function authHeaders() {
  const token = localStorage.getItem('token')
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Request failed')
  }
  return res.json()
}

// ── Auth ──────────────────────────────────────────────
export const register = (data) =>
  fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse)

export const login = (data) =>
  fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse)

// ── Learner ───────────────────────────────────────────
export const getDashboard = () =>
  fetch(`${BASE}/learner/dashboard`, {
    headers: authHeaders()
  }).then(handleResponse)

export const updateProfile = (data) =>
  fetch(`${BASE}/learner/profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse)

export const getFullProfile = () =>
  fetch(`${BASE}/learner/profile/full`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const editLearnerProfile = (data) =>
  fetch(`${BASE}/learner/profile/edit`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(data)
  }).then(r => r.json())

export const getLearnerIncomingRequests = () =>
  fetch(`${BASE}/match/requests/incoming-learner`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())  

// ── Matching ──────────────────────────────────────────
export const getProfileStatus = () =>
  fetch(`${BASE}/learner/profile-status`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getMatches = () =>
  fetch(`${BASE}/match/results`, {
    headers: authHeaders()
  }).then(handleResponse)

export const requestMatch = (tutorId, subject, matchType) =>
  fetch(`${BASE}/match/request/${tutorId}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ subject, match_type: matchType })
  }).then(handleResponse)

export const getIncomingRequests = () =>
  fetch(`${BASE}/match/requests/incoming`, {
    headers: authHeaders()
  }).then(handleResponse)

export const respondToMatch = (matchId, action) =>
  fetch(`${BASE}/match/request/${matchId}/respond?action=${action}`, {
    method: 'PUT',
    headers: authHeaders()
  }).then(handleResponse)

export const bookSession = (data) =>
  fetch(`${BASE}/learner/sessions/book`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  }).then(handleResponse)

export const getSessions = () =>
  fetch(`${BASE}/learner/sessions`, {
    headers: authHeaders()
  }).then(handleResponse)


// ── Tutor ─────────────────────────────────────────────
export const getTutorDashboard = () =>
  fetch(`${BASE}/tutor/dashboard`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getTutorEarnings = () =>
  fetch(`${BASE}/tutor/earnings`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getTutorLearners = () =>
  fetch(`${BASE}/tutor/learners`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getTutorSessions = () =>
  fetch(`${BASE}/tutor/sessions`, {
    headers: authHeaders()
  }).then(handleResponse)

export const submitVerification = (subjects, declaration, file1, file2) => {
  const form = new FormData()
  form.append('subjects', subjects.join(','))
  form.append('declaration', declaration)
  form.append('file', file1)
  if (file2) form.append('file2', file2)
  return fetch(`${BASE}/admin/verifications`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    body: form
  }).then(r => {
    if (!r.ok) return r.json().then(e => { throw new Error(e.detail) })
    return r.json()
  })
}

export const getTutorFullProfile = () =>
  fetch(`${BASE}/tutor/profile/full`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const editTutorProfile = (data) =>
  fetch(`${BASE}/tutor/profile/edit`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(data)
  }).then(r => r.json())
// ── AI Study Bot ──────────────────────────────────────
export const uploadMaterial = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return fetch(`${BASE}/ai/upload`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
    body: fd
  }).then(handleResponse)
}

export const getMaterials = () =>
  fetch(`${BASE}/ai/materials`, {
    headers: authHeaders()
  }).then(handleResponse)

export const deleteMaterial = (materialId) =>
  fetch(`${BASE}/ai/materials/${materialId}`, {
    method: 'DELETE',
    headers: authHeaders()
  }).then(handleResponse)

export const queryAI = (query, fileIds = []) =>
  fetch(`${BASE}/ai/query`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ query, file_ids: fileIds })
  }).then(handleResponse)

// ── Admin ─────────────────────────────────────────────
export const getAdminDashboard = () =>
  fetch(`${BASE}/admin/dashboard`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getAllUsers = () =>
  fetch(`${BASE}/admin/users`, {
    headers: authHeaders()
  }).then(handleResponse)

export const suspendUser = (userId) =>
  fetch(`${BASE}/admin/users/${userId}/suspend`, {
    method: 'PUT',
    headers: authHeaders()
  }).then(handleResponse)

export const getPendingVerifications = () =>
  fetch(`${BASE}/admin/verifications`, {
    headers: authHeaders()
  }).then(handleResponse)

export const approveVerification = (verificationId, action) =>
  fetch(`${BASE}/admin/verifications/${verificationId}/approve?action=${action}`, {
    method: 'PUT',
    headers: authHeaders()
  }).then(handleResponse)

export const revokeVerification = (userId) =>
  fetch(`${BASE}/admin/users/${userId}/revoke-verification`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => {
    if (!r.ok) return r.json().then(e => { throw new Error(e.detail) })
    return r.json()
  })


export const getAllDisputes = () =>
  fetch(`${BASE}/disputes/all`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const resolveDispute = (id, resolutionNote) =>
  fetch(`${BASE}/disputes/${id}/resolve`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ resolution_note: resolutionNote })
  }).then(r => r.json())

export const fileDispute = (againstUserId, disputeType, description) =>
  fetch(`${BASE}/disputes/file`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({
      against_user_id: againstUserId,
      dispute_type: disputeType,
      description: description
    })
  }).then(r => {
    if (!r.ok) return r.json().then(e => { throw new Error(e.detail) })
    return r.json()
  })
// ── Messages ──────────────────────────────────────────────
export const getContacts = () =>
  fetch(`${BASE}/messages/contacts`, {
    headers: authHeaders()
  }).then(handleResponse)

export const getConversation = (otherUserId) =>
  fetch(`${BASE}/messages/${otherUserId}`, {
    headers: authHeaders()
  }).then(handleResponse)

export const sendMessage = (receiverId, content) =>
  fetch(`${BASE}/messages/send`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ receiver_id: receiverId, content })
  }).then(handleResponse)


// ── Payments ──────────────────────────────────────────────
export const initializePayment = (sessionId, amount) =>
  fetch(`${BASE}/payments/initialize`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ session_id: sessionId, amount })
  }).then(handleResponse)

export const verifyPayment = (reference) =>
  fetch(`${BASE}/payments/verify/${reference}`, {
    headers: authHeaders()
  }).then(handleResponse)

// ── Disputes ──────────────────────────────────────────────
export const getMyDisputes = () =>
  fetch(`${BASE}/disputes/mine`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

// ── Support ──────────────────────────────────────────────
export const sendSupportMessage = (message, disputeId = null) =>
  fetch(`${BASE}/support/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ message, dispute_id: disputeId })
  }).then(r => {
    if (!r.ok) return r.json().then(e => { throw new Error(e.detail) })
    return r.json()
  })

export const getSupportConversation = () =>
  fetch(`${BASE}/support/conversation`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const closeSupportConversation = () =>
  fetch(`${BASE}/support/conversation/close`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const getAdminSupportConversations = () =>
  fetch(`${BASE}/support/admin/conversations`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const getAdminConversationMessages = (id) =>
  fetch(`${BASE}/support/admin/conversations/${id}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())

export const adminReply = (id, message) =>
  fetch(`${BASE}/support/admin/conversations/${id}/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ message })
  }).then(r => r.json())

export const adminResolveConversation = (id) =>
  fetch(`${BASE}/support/admin/conversations/${id}/resolve`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }).then(r => r.json())