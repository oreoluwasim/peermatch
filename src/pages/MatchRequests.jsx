import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TutorSidebar from '../components/TutorSidebar'
import { getIncomingRequests, respondToMatch } from '../services/api'

export default function MatchRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [actioned, setActioned] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    getIncomingRequests()
      .then(data => setRequests(data.requests || []))
      .catch(() => setError('Could not load requests.'))
      .finally(() => setLoading(false))
  }, [])

  const handle = async (id, action) => {
    try {
      await respondToMatch(id, action)
      setActioned(prev => ({ ...prev, [id]: action }))
    } catch {
      alert('Could not process request.')
    }
  }

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading requests...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Match requests</h1>
        <p className="text-sm text-gray-500 mb-6">
          Review and respond to incoming learner requests
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        {requests.length === 0 && !error ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No pending requests</p>
            <p className="text-xs text-gray-500">New match requests from learners will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map(r => {
              const action = actioned[r.id]
              const isAccepted = action === 'accept' || r.status === 'accepted'

              return (
                <div key={r.id} className="bg-white border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-sm font-medium text-purple-800">
                      {r.initials}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-500">
                        {r.subject} · {r.department} · {r.year}
                      </p>
                    </div>
                    <span className="text-xs bg-purple-50 text-purple-800 px-2 py-1 rounded-full capitalize">
                      {r.match_type}
                    </span>
                  </div>

                  {isAccepted ? (
                    <div className="space-y-2">
                      <p className="text-xs text-teal-700 text-center py-2 bg-teal-50 rounded-lg">
                        Accepted — session will be scheduled ✓
                      </p>
                      <button
                        onClick={() => navigate(`/messages?user=${r.learner_id}`)}
                        className="w-full py-2 border border-purple-200 text-purple-700 text-sm rounded-lg hover:bg-purple-50 transition-colors">
                        Message {r.name.split(' ')[0]}
                      </button>
                    </div>
                  ) : action === 'decline' ? (
                    <p className="text-xs text-gray-400 text-center py-2">Declined</p>
                  ) : (
                    <div className="flex gap-3">
                      <button onClick={() => handle(r.id, 'accept')}
                        className="flex-1 py-2 bg-teal-700 text-white text-sm rounded-lg hover:bg-teal-800 transition-colors">
                        Accept
                      </button>
                      <button onClick={() => handle(r.id, 'decline')}
                        className="flex-1 py-2 border border-gray-200 text-gray-500 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                        Decline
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