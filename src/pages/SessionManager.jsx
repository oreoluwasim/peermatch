import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorSessions } from '../services/api'

export default function SessionManager() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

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
        <h1 className="text-xl font-medium text-gray-900 mb-1">Sessions</h1>
        <p className="text-sm text-gray-500 mb-6">
          Manage your upcoming and past tutoring sessions
        </p>

        {/* Filter tabs */}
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
              <div key={s.id} className="grid grid-cols-6 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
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
                    <button className="text-xs bg-teal-700 text-white px-2 py-0.5 rounded-lg hover:bg-teal-800">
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