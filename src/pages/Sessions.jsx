import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { getSessions } from '../services/api'

export default function Sessions() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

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

  const mockSessions = [
    { id: 1, tutorName: 'Amara Kalu', subject: 'Data Structures', scheduledTime: 'Today · 4:00 PM', format: 'Online', status: 'upcoming' },
    { id: 2, tutorName: 'Tunde Nwosu', subject: 'Algorithms', scheduledTime: 'Thu · 2:00 PM', format: 'In-person', status: 'upcoming' },
    { id: 3, tutorName: 'Fatima Musa', subject: 'Linear Algebra', scheduledTime: 'Sat · 11:00 AM', format: 'Online', status: 'upcoming' },
    { id: 4, tutorName: 'Amara Kalu', subject: 'Data Structures', scheduledTime: 'Apr 18 · 4:00 PM', format: 'Online', status: 'completed' },
    { id: 5, tutorName: 'Tunde Nwosu', subject: 'Algorithms', scheduledTime: 'Apr 15 · 2:00 PM', format: 'Online', status: 'completed' },
  ]

  const displayed = sessions
  const filtered = filter === 'All' ? displayed : displayed.filter(s => s.status === filter.toLowerCase())

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar role="learner" />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading sessions...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar role="learner" />
      <main className="flex-1 overflow-auto p-6">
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
              <div key={s.id || i} className="grid grid-cols-5 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                    {s.tutorName?.split(' ').map(n => n[0]).join('') || 'TU'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.tutorName || 'Tutor'}</p>
                    <p className="text-xs text-gray-500">{s.subject}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-600">
                  {s.scheduledTime || new Date(s.scheduledTime).toLocaleString()}
                </span>
                <span className="text-sm text-gray-600">{s.format}</span>

                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'upcoming'
                    ? 'bg-teal-50 text-teal-700'
                    : 'bg-gray-100 text-gray-500'
                    }`}>
                    {s.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                  </span>
                  {s.status === 'upcoming' && (
                    <button className="text-xs bg-purple-700 text-white px-2 py-0.5 rounded-lg hover:bg-purple-800">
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