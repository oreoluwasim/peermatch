import { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getPendingVerifications, approveVerification } from '../services/api'

export default function TutorApprovals() {
  const [verifications, setVerifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [actioned, setActioned] = useState({})

  useEffect(() => {
    getPendingVerifications()
      .then(data => setVerifications(data.verifications || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handle = async (id, action) => {
    try {
      await approveVerification(id, action)
      setActioned(prev => ({ ...prev, [id]: action }))
    } catch (err) {
      alert('Could not process verification.')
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
        <h1 className="text-xl font-medium text-gray-900 mb-1">Tutor approvals</h1>
        <p className="text-sm text-gray-500 mb-6">
          Review submitted credentials and approve or reject tutor applications (FR11)
        </p>

        {verifications.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No pending verifications</p>
            <p className="text-xs text-gray-500">All tutor applications have been reviewed</p>
          </div>
        ) : (
          <div className="space-y-4">
            {verifications.map(v => {
              const action = actioned[v.id]
              let subjects = []
              subjects = v.subjects ? v.subjects.split(',').map(s => s.trim()) : []

              return (
                <div key={v.id} className="bg-white border border-gray-100 rounded-xl p-5">
                  <div className="flex items-start gap-4 mb-4">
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
                            <span key={s} className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full">Pending</span>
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
      </main>
    </div>
  )
}