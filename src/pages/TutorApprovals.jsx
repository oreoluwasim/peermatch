import { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getPendingVerifications, approveVerification, revokeVerification } from '../services/api'

export default function TutorApprovals() {
  const [verifications, setVerifications] = useState([])
  const [verifiedTutors, setVerifiedTutors] = useState([])
  const [loading, setLoading] = useState(true)
  const [actioned, setActioned] = useState({})
  const [revoking, setRevoking] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    getPendingVerifications()
      .then(data => {
        setVerifications(data.verifications || [])
        setVerifiedTutors(data.verifiedTutors || [])
      })
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handle = async (id, action) => {
    try {
      await approveVerification(id, action)
      setActioned(prev => ({ ...prev, [id]: action }))
      if (action === 'approve') {
        // Move approved tutor into verified list
        const v = verifications.find(x => x.id === id)
        if (v) {
          setVerifiedTutors(prev => [...prev, {
            id: v.user_id,
            name: v.name,
            department: '—',
            email: ''
          }])
        }
        showToast('Tutor approved and verified')
      } else {
        showToast('Application rejected', 'error')
      }
    } catch {
      showToast('Could not process verification', 'error')
    }
  }

  const handleRevoke = async (userId, name) => {
    if (!window.confirm(`Revoke verified status for ${name}? They will need to reapply.`)) return
    setRevoking(userId)
    try {
      await revokeVerification(userId)
      setVerifiedTutors(prev => prev.filter(t => t.id !== userId))
      showToast(`Verification revoked for ${name}`)
    } catch {
      showToast('Could not revoke verification', 'error')
    } finally {
      setRevoking(null)
    }
  }

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading verifications...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-6">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${toast.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
            {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
          </div>
        )}

        <h1 className="text-xl font-medium text-gray-900 mb-1">Tutor approvals</h1>
        <p className="text-sm text-gray-500 mb-6">
          Review peer tutor applications and manage verified tutor status
        </p>

        {/* Pending applications */}
        <p className="text-sm font-medium text-gray-700 mb-3">
          Pending applications
          {verifications.length > 0 && (
            <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
              {verifications.filter(v => !actioned[v.id]).length} pending
            </span>
          )}
        </p>

        {verifications.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-6 text-center mb-6">
            <p className="text-sm font-medium text-gray-900 mb-1">No pending applications</p>
            <p className="text-xs text-gray-500">All tutor applications have been reviewed</p>
          </div>
        ) : (
          <div className="space-y-4 mb-8">
            {verifications.map(v => {
              const action = actioned[v.id]
              const subjects = v.subjects
                ? v.subjects.split(',').map(s => s.trim()).filter(Boolean)
                : []

              return (
                <div key={v.id} className="bg-white border border-gray-100 rounded-xl p-5">
                  <div className="flex items-start gap-4 mb-3">
                    <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-sm font-medium text-amber-800">
                      {v.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{v.name}</p>
                      <p className="text-xs text-gray-500">
                        Submitted {new Date(v.submittedAt).toLocaleDateString()}
                      </p>
                      {subjects.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {subjects.map(s => (
                            <span key={s} className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full">
                      Pending
                    </span>
                  </div>

                  {/* Declaration */}
                  {v.declaration && (
                    <div className="bg-gray-50 rounded-lg px-4 py-3 mb-3">
                      <p className="text-xs text-gray-500 mb-1 font-medium">Tutoring statement</p>
                      <p className="text-xs text-gray-700 leading-relaxed">{v.declaration}</p>
                    </div>
                  )}

                  {/* Submitted files */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {v.credential_file && (
                      <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-lg px-3 py-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                        </svg>
                        <span className="text-xs text-blue-700">
                          Transcript: {v.credential_file.split('/').pop()}
                        </span>
                      </div>
                    )}
                    {v.credential_file_2 && (
                      <div className="flex items-center gap-1.5 bg-purple-50 border border-purple-100 rounded-lg px-3 py-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                        </svg>
                        <span className="text-xs text-purple-700">
                          Recommendation: {v.credential_file_2.split('/').pop()}
                        </span>
                      </div>
                    )}
                  </div>

                  {action === 'approve' ? (
                    <p className="text-sm text-center py-2 bg-teal-50 text-teal-800 rounded-lg">
                      Approved — tutor account activated ✓
                    </p>
                  ) : action === 'reject' ? (
                    <p className="text-sm text-center py-2 bg-red-50 text-red-700 rounded-lg">
                      Rejected — applicant notified
                    </p>
                  ) : (
                    <div className="flex gap-3">
                      <button onClick={() => handle(v.id, 'approve')}
                        className="flex-1 py-2 bg-teal-700 text-white text-sm rounded-lg hover:bg-teal-800 transition-colors">
                        Approve
                      </button>
                      <button onClick={() => handle(v.id, 'reject')}
                        className="flex-1 py-2 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50 transition-colors">
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Verified tutors — revoke panel */}
        <p className="text-sm font-medium text-gray-700 mb-3">
          Verified tutors
          <span className="ml-2 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
            {verifiedTutors.length} active
          </span>
        </p>

        {verifiedTutors.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-6 text-center">
            <p className="text-sm text-gray-400">No verified tutors yet</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            {verifiedTutors.map((t, i) => (
              <div key={t.id}
                className={`flex items-center gap-4 px-5 py-3.5 ${i < verifiedTutors.length - 1 ? 'border-b border-gray-50' : ''
                  }`}>
                <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center text-xs font-medium text-teal-800">
                  {t.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.department}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-teal-50 border border-teal-200 rounded-full px-2.5 py-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-600"></div>
                    <span className="text-xs text-teal-800">Verified</span>
                  </div>
                  <button
                    onClick={() => handleRevoke(t.id, t.name)}
                    disabled={revoking === t.id}
                    className="text-xs px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40">
                    {revoking === t.id ? 'Revoking…' : 'Revoke'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}