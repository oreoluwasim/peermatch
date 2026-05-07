import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { getSessions } from '../services/api'

export default function Sessions() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [joinSession, setJoinSession] = useState(null)

  useEffect(() => {
    getSessions()
      .then(data => {
        const real = (data.sessions || []).map(s => ({
          ...s,
          scheduledTime: new Date(s.scheduledTime).toLocaleString('en-GB', {
            weekday: 'short', day: 'numeric', month: 'short',
            hour: '2-digit', minute: '2-digit'
          })
        }))
        setSessions(real)
      })
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  const displayed = sessions
  const filtered = filter === 'All' ? displayed : displayed.filter(s => s.status === filter.toLowerCase())

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading sessions...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">

        {/* Join modal */}
        {joinSession && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
              <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke="#6d28d9" strokeWidth="2">
                  <path d="M15 10l4.553-2.069A1 1 0 0 1 21 8.82v6.36a1 1 0 0 1-1.447.894L15 14" />
                  <rect x="3" y="6" width="12" height="12" rx="2" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900 text-center mb-1">
                Join session with {joinSession.tutorName}
              </p>
              <p className="text-xs text-gray-500 text-center mb-1">
                {joinSession.subject} · {joinSession.scheduledTime}
              </p>
              <p className="text-xs text-gray-500 text-center mb-4">
                Format: {joinSession.format}
              </p>
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-4">
                <p className="text-xs text-purple-800 text-center leading-relaxed">
                  This session is conducted via your agreed platform with your tutor.
                  Check your <span className="font-medium">Messages</span> for the
                  session link or meeting details.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { setJoinSession(null); navigate('/messages') }}
                  className="flex-1 py-2 bg-purple-700 text-white text-sm rounded-lg hover:bg-purple-800 transition-colors">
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

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">Sessions</h1>
            <p className="text-sm text-gray-500 mt-0.5">Your upcoming and past study sessions</p>
          </div>
          <button onClick={() => navigate('/book-session')}
            className="bg-purple-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-800 transition-colors">
            Book a session
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {['All', 'Upcoming', 'Completed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${filter === f
                ? 'bg-purple-700 text-white border-purple-700'
                : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{f}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No sessions found</p>
            <p className="text-xs text-gray-500 mb-4">Book a session with one of your matched peers</p>
            <button onClick={() => navigate('/book-session')}
              className="bg-purple-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-800">
              Book a session
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-5 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
              <span className="col-span-2">Tutor & subject</span>
              <span>Date & time</span>
              <span>Format</span>
              <span>Status</span>
            </div>
            {filtered.map((s, i) => (
              <div key={s.id || i}
                className="grid grid-cols-5 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                    {s.tutorName?.split(' ').map(n => n[0]).join('') || 'TU'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.tutorName || 'Tutor'}</p>
                    <p className="text-xs text-gray-500">{s.subject}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-600">{s.scheduledTime}</span>
                <span className="text-sm text-gray-600">{s.format}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'upcoming'
                    ? 'bg-teal-50 text-teal-700'
                    : 'bg-gray-100 text-gray-500'
                    }`}>
                    {s.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                  </span>
                  {s.status === 'upcoming' && (
                    <button
                      onClick={() => setJoinSession(s)}
                      className="text-xs bg-purple-700 text-white px-2 py-0.5 rounded-lg hover:bg-purple-800">
                      Join
                    </button>
                  )}
                  {s.status === 'completed' && (
                    <button
                      onClick={() => navigate(`/report?againstId=${s.tutorId}&againstName=${encodeURIComponent(s.tutorName)}&subject=${encodeURIComponent(s.subject)}`)}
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