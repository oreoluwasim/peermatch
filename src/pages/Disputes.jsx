import { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getAllDisputes, resolveDispute } from '../services/api'
import { useNavigate } from 'react-router-dom'

const TYPE_STYLES = {
  'No-show': 'bg-red-50 text-red-700',
  'Payment': 'bg-amber-50 text-amber-700',
  'Conduct': 'bg-purple-50 text-purple-700',
  'Other': 'bg-gray-100 text-gray-600'
}

export default function Disputes() {
  const [disputes, setDisputes] = useState([])
  const [loading, setLoading] = useState(true)
  const [resolving, setResolving] = useState(null)
  const [noteInputs, setNoteInputs] = useState({})
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getAllDisputes()
      .then(data => setDisputes(data.disputes || []))
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleResolve = async (id) => {
    setResolving(id)
    try {
      await resolveDispute(id, noteInputs[id] || '')
      setDisputes(prev =>
        prev.map(d => d.id === id
          ? { ...d, status: 'resolved', resolutionNote: noteInputs[id] || '' }
          : d
        )
      )
      showToast('Dispute marked as resolved')
    } catch {
      showToast('Could not resolve dispute', 'error')
    } finally {
      setResolving(null)
    }
  }

  const open = disputes.filter(d => d.status === 'open')
  const resolved = disputes.filter(d => d.status === 'resolved')

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading disputes...</p>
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

        <h1 className="text-xl font-medium text-gray-900 mb-1">Disputes & reports</h1>
        <p className="text-sm text-gray-500 mb-6">
          Review and resolve reported issues between learners and tutors
        </p>

        {/* Open disputes */}
        <p className="text-sm font-medium text-gray-700 mb-3">
          Open disputes
          {open.length > 0 && (
            <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
              {open.length} open
            </span>
          )}
        </p>

        {open.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-6 text-center mb-6">
            <p className="text-sm font-medium text-gray-900 mb-1">No open disputes</p>
            <p className="text-xs text-gray-500">All reported issues have been resolved</p>
          </div>
        ) : (
          <div className="space-y-4 mb-8">
            {open.map(d => (
              <div key={d.id} className="bg-white border border-gray-100 rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[d.type] || TYPE_STYLES['Other']}`}>
                        {d.type}
                      </span>
                      <span className="text-xs text-gray-400">Filed {d.filedAt}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {d.learner} vs {d.tutor}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-red-50 text-red-700">
                    Open
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-4 bg-gray-50 rounded-lg p-3">
                  {d.description}
                </p>

                {/* Resolution note input */}
                <textarea
                  value={noteInputs[d.id] || ''}
                  onChange={e => setNoteInputs(prev => ({ ...prev, [d.id]: e.target.value }))}
                  placeholder="Add a resolution note (optional)..."
                  rows={2}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none placeholder-gray-300"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => handleResolve(d.id)}
                    disabled={resolving === d.id}
                    className="flex-1 py-2 bg-teal-700 text-white text-sm rounded-lg hover:bg-teal-800 disabled:opacity-40 transition-colors">
                    {resolving === d.id ? 'Resolving…' : 'Mark as resolved'}
                  </button>
                  <button
                    onClick={() => navigate(`/admin/support?disputeId=${d.id}`)}
                    className="flex-1 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                    Contact both parties
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resolved disputes */}
        {resolved.length > 0 && (
          <>
            <p className="text-sm font-medium text-gray-700 mb-3">
              Resolved
              <span className="ml-2 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                {resolved.length}
              </span>
            </p>
            <div className="space-y-3">
              {resolved.map(d => (
                <div key={d.id} className="bg-white border border-gray-100 rounded-xl p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[d.type] || TYPE_STYLES['Other']}`}>
                          {d.type}
                        </span>
                        <span className="text-xs text-gray-400">Filed {d.filedAt}</span>
                        {d.resolvedAt && (
                          <span className="text-xs text-gray-400">· Resolved {d.resolvedAt}</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {d.learner} vs {d.tutor}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-teal-50 text-teal-700">
                      Resolved
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 mb-2">
                    {d.description}
                  </p>
                  {d.resolutionNote && (
                    <p className="text-xs text-teal-700 bg-teal-50 rounded-lg px-3 py-2">
                      Resolution: {d.resolutionNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {disputes.length === 0 && (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No disputes filed yet</p>
            <p className="text-xs text-gray-500">
              Disputes filed by learners will appear here for admin review
            </p>
          </div>
        )}

      </main>
    </div>
  )
}