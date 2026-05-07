import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorSessions } from '../services/api'

export default function SessionManager() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [joinSession, setJoinSession] = useState(null)

  useEffect(() => {
    getTutorSessions()
      .then(data => setSessions(data.sessions || []))
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all'
    ? sessions
    : sessions.filter(s => s.status === filter)

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading sessions...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">

        {/* Join modal */}
        {joinSession && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
              <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke="#0d9488" strokeWidth="2">
                  <path d="M15 10l4.553-2.069A1 1 0 0 1 21 8.82v6.36a1 1 0 0 1-1.447.894L15 14" />
                  <rect x="3" y="6" width="12" height="12" rx="2" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900 text-center mb-1">
                Session with {joinSession.name}
              </p>
              <p className="text-xs text-gray-500 text-center mb-1">
                {joinSession.course} · {joinSession.date} {joinSession.time}
              </p>
              <p className="text-xs text-gray-500 text-center mb-4">
                Format: {joinSession.format}
              </p>
              <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 mb-4">
                <p className="text-xs text-teal-800 text-center leading-relaxed">
                  Sessions are conducted via your agreed platform with your learner.
                  Share the session link or meeting details via
                  <span className="font-medium"> Messages</span>.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { setJoinSession(null); navigate('/messages') }}
                  className="flex-1 py-2 bg-teal-700 text-white text-sm rounded-lg hover:bg-teal-800 transition-colors">
                  Go to messages
                </button>
                <button
                  onClick={() => setJoinSession(null)}
                  className="flex-1 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <h1 className="text-xl font-medium text-gray-900 mb-1">Sessions</h1>
        <p className="text-sm text-gray-500 mb-6">
          Manage your upcoming and past tutoring sessions
        </p>

        <div className="flex gap-2 mb-4">
          {[['all', 'All'], ['upcoming', 'Upcoming'], ['completed', 'Completed']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${filter === val
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>
              {label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No sessions found</p>
            <p className="text-xs text-gray-500">Sessions will appear here once booked</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-6 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
              <span className="col-span-2">Learner</span>
              <span>Course</span>
              <span>Date & Time</span>
              <span>Format</span>
              <span>Status</span>
            </div>
            {filtered.map((s) => (
              <div key={s.id}
                className="grid grid-cols-6 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="col-span-2 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                    {s.initials}
                  </div>
                  <span className="text-sm text-gray-900">{s.name}</span>
                </div>
                <span className="text-sm text-gray-600">{s.course}</span>
                <span className="text-sm text-gray-600">{s.date} {s.time}</span>
                <span className="text-sm text-gray-600">{s.format}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'upcoming' ? 'bg-teal-50 text-teal-700' :
                      s.status === 'completed' ? 'bg-gray-100 text-gray-500' :
                        'bg-amber-50 text-amber-700'
                    }`}>
                    {s.status}
                  </span>
                  {s.status === 'upcoming' && (
                    <button
                      onClick={() => setJoinSession(s)}
                      className="text-xs bg-teal-700 text-white px-2 py-0.5 rounded-lg hover:bg-teal-800">
                      Join
                    </button>
                  )}
                  {s.status === 'completed' && (
                    <button
                      onClick={() => navigate(`/report?againstId=${s.learnerId}&againstName=${encodeURIComponent(s.name)}&subject=${encodeURIComponent(s.course)}`)}
                      className="text-xs text-red-500 hover:text-red-700 border border-red-200 px-2 py-0.5 rounded-lg hover:bg-red-50 transition-colors">
                      Report
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}