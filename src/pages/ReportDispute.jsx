import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import Sidebar from '../components/Sidebar'
import TutorSidebar from '../components/TutorSidebar'
import { fileDispute, getMyDisputes } from '../services/api'

const DISPUTE_TYPES = ['No-show', 'Payment', 'Conduct', 'Other']

export default function ReportDispute() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const prefilledId = searchParams.get('againstId')
  const prefilledName = searchParams.get('againstName')
  const prefilledSession = searchParams.get('subject')

  const [disputeType, setDisputeType] = useState('')
  const [description, setDescription] = useState('')
  const [againstId, setAgainstId] = useState(prefilledId || '')
  const [againstName] = useState(prefilledName || '')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [myDisputes, setMyDisputes] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  const SidebarComponent = user?.role === 'tutor' ? TutorSidebar : Sidebar

  useEffect(() => {
    getMyDisputes()
      .then(data => setMyDisputes(data.disputes || []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false))
  }, [])

  const canSubmit = disputeType && description.trim().length > 20 && againstId

  const handleSubmit = async () => {
    if (!canSubmit) return
    setSubmitting(true)
    setError('')
    try {
      await fileDispute(parseInt(againstId), disputeType, description)
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Could not file dispute. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) return (
    <div className="flex h-screen bg-gray-50">
      <SidebarComponent />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-md text-center">
          <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <p className="text-lg font-medium text-gray-900 mb-2">Dispute filed</p>
          <p className="text-sm text-gray-500 mb-6">
            Your report has been submitted and will be reviewed by the admin team.
          </p>
          <button
            onClick={() => navigate(user?.role === 'tutor' ? '/tutor/sessions' : '/sessions')}
            className="px-5 py-2 bg-purple-700 text-white text-sm rounded-lg hover:bg-purple-800">
            Back to sessions
          </button>
        </div>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarComponent />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Report an issue</h1>
        <p className="text-sm text-gray-500 mb-6">
          File a dispute for admin review. All reports are confidential.
        </p>

        {/* File dispute form */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-6">
          <p className="text-sm font-medium text-gray-900 mb-4">New report</p>

          {/* Against — prefilled if coming from sessions page */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reporting against
            </label>
            {againstName ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                  {againstName.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="text-sm text-gray-900">{againstName}</span>
              </div>
            ) : (
              <input
                value={againstId}
                onChange={e => setAgainstId(e.target.value)}
                placeholder="Enter user ID"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            )}
            {prefilledSession && (
              <p className="text-xs text-gray-400 mt-1">Session: {prefilledSession}</p>
            )}
          </div>

          {/* Dispute type */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Issue type
            </label>
            <div className="flex flex-wrap gap-2">
              {DISPUTE_TYPES.map(t => (
                <button key={t} onClick={() => setDisputeType(t)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    disputeType === t
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-400'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe what happened in as much detail as possible..."
              className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none placeholder-gray-300"
            />
            <p className={`text-xs mt-1 ${
              description.trim().length < 20 ? 'text-gray-400' : 'text-teal-600'
            }`}>
              {description.trim().length < 20
                ? `${20 - description.trim().length} more characters needed`
                : '✓ Description looks good'}
            </p>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            disabled={!canSubmit || submitting}
            onClick={handleSubmit}
            className="w-full py-2.5 bg-purple-700 text-white rounded-lg text-sm font-medium hover:bg-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            {submitting ? 'Submitting…' : 'Submit report'}
          </button>
        </div>

        {/* Past disputes */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-3">My past reports</p>
          {loadingHistory ? (
            <p className="text-xs text-gray-400">Loading...</p>
          ) : myDisputes.length === 0 ? (
            <p className="text-sm text-gray-400">No reports filed yet</p>
          ) : (
            <div className="space-y-3">
              {myDisputes.map(d => (
                <div key={d.id}
                  className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-medium text-gray-700">{d.type}</span>
                      <span className="text-xs text-gray-400">· {d.filedAt}</span>
                    </div>
                    <p className="text-xs text-gray-500">Against: {d.against}</p>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{d.description}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ml-3 flex-shrink-0 ${
                    d.status === 'resolved'
                      ? 'bg-teal-50 text-teal-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}