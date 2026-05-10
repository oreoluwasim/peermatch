import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { getMatches, requestMatch } from '../services/api'
import { useProfileCheck } from '../services/useProfileCheck'

export default function MatchResults() {
  const profileReady = useProfileCheck()
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [requested, setRequested] = useState([])

  useEffect(() => {
    getMatches()
      .then(data => {
        setMatches(data.matches || [])
        // Pre-populate requested state from existing pending requests
        const alreadyRequested = (data.matches || [])
          .filter(m => m.already_requested)
          .map(m => m.tutor_id)
        setRequested(alreadyRequested)
      })
      .catch(() => setError('Could not load matches. Make sure you are logged in.'))
      .finally(() => setLoading(false))
  }, [])

  const handleRequest = async (match) => {
    try {
      await requestMatch(
        match.tutor_id,
        match.subject || 'General',
        match.match_type || 'tutoring'  // use the actual match type
      )
      setRequested(prev => [...prev, match.tutor_id])
    } catch (err) {
      alert('Could not send request. You may have already requested this tutor.')
    }
  }

  const filtered = filter === 'All'
    ? matches
    : matches.filter(m => {
      if (filter === 'Tutor') return m.match_type === 'tutoring'
      if (filter === 'Study partner') return m.match_type === 'study_partner'
      return true
    })

  if (profileReady === null) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Checking profile...</p>
        </div>
      </main>
    </div>
  )

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Running ML matching engine...</p>
          <p className="text-xs text-gray-400 mt-1">Calculating compatibility scores</p>
        </div>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <div className="mb-6">
          <h1 className="text-xl font-medium text-gray-900">Match results</h1>
          <p className="text-sm text-gray-500 mt-0.5">Ranked by compatibility score from your profile</p>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        ) : matches.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No matches found yet</p>
            <p className="text-xs text-gray-500 mb-4">Complete your profile to improve your match results</p>
            <button onClick={() => navigate('/profile-setup')}
              className="bg-purple-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-800">
              Complete profile
            </button>
          </div>
        ) : (
          <>
            <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
              </div>
              <div>
                <p className="text-sm font-medium text-purple-900">ML engine ran successfully</p>
                <p className="text-xs text-purple-600">
                  {matches.length} matches found based on your courses, GPA, learning style and availability
                </p>
              </div>
            </div>

            <div className="flex gap-2 mb-4">
              {[
                ['All', matches.length],
                ['Tutor', matches.filter(m => m.match_type === 'tutoring').length],
                ['Study partner', matches.filter(m => m.match_type === 'study_partner').length]
              ].map(([f, count]) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${filter === f
                    ? 'bg-purple-700 text-white border-purple-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                    }`}>
                  {f}{count > 0 && (
                    <span className={`text-xs ml-1 ${filter === f ? 'text-purple-200' : 'text-gray-400'
                      }`}>({count})</span>
                  )}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filtered.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-500">
                    No {filter.toLowerCase()} matches found
                  </p>
                </div>
              ) : filtered.map((m, i) => (
                <div key={m.tutor_id}
                  className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4">
                  <span className="text-xs text-gray-400 w-4">#{i + 1}</span>
                  <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-sm font-medium text-purple-800">
                    {m.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">
                      {m.department} · {m.year}
                      {m.learning_style && ` · ${m.learning_style} learner`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 capitalize">
                      {m.match_type === 'study_partner' ? 'Study partner' : 'Tutor'}
                    </p>
                    {m.expertise && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {JSON.parse(m.expertise || '[]').slice(0, 3).map(e => (
                          <span key={e}
                            className="text-xs bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded">
                            {e}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <p className={`text-lg font-medium ${m.compatibility_score >= 85 ? 'text-teal-700' :
                      m.compatibility_score >= 70 ? 'text-purple-700' : 'text-amber-600'
                      }`}>{m.compatibility_score}%</p>
                    <p className="text-xs text-gray-400">match</p>
                  </div>
                  {m.request_status === 'accepted' ? (
                    <div className="flex flex-col gap-1.5 items-end">
                      <span className="text-xs px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
                        Matched ✓
                      </span>
                      <button
                        onClick={() => navigate(`/messages?user=${m.tutor_id}`)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-white text-purple-700 border border-purple-200 hover:bg-purple-50 transition-colors">
                        Message
                      </button>
                    </div>
                  ) : m.request_status === 'pending' || requested.includes(m.tutor_id) ? (
                    <span className="text-xs px-3 py-1.5 rounded-lg bg-gray-50 text-gray-500 border border-gray-200">
                      Requested ✓
                    </span>
                  ) : (
                    <button onClick={() => handleRequest(m)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-purple-700 text-white hover:bg-purple-800 transition-colors">
                      Request match
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}