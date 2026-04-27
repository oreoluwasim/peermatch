import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorDashboard } from '../services/api'

const requests = [
  { id: 1, name: 'Oreoluwa Sim-Afe', initials: 'OS', subject: 'Data Structures', type: 'Tutoring', score: 94 },
  { id: 2, name: 'Tunde Nwosu', initials: 'TN', subject: 'Algorithms', type: 'Study partner', score: 79 },
]
const sessions = [
  { day: 'Today', time: '4 PM', name: 'Oreoluwa Sim-Afe', course: 'Data Structures · Online', join: true },
  { day: 'Thu', time: '2 PM', name: 'Fatima Musa', course: 'Linear Algebra · In-person', join: false },
  { day: 'Sat', time: '11 AM', name: 'Bello Ibrahim', course: 'Data Structures · Online', join: false },
]
const learners = [
  { name: 'Oreoluwa Sim-Afe', initials: 'OS', course: 'Data Structures', sessions: 6, progress: 78 },
  { name: 'Fatima Musa', initials: 'FM', course: 'Linear Algebra', sessions: 4, progress: 55 },
  { name: 'Bello Ibrahim', initials: 'BI', course: 'Data Structures', sessions: 2, progress: 22 },
]

export default function TutorDashboard() {
  const navigate = useNavigate()
  const [accepted, setAccepted] = useState([])
  const [declined, setDeclined] = useState([])
  const [stats, setStats] = useState({
    totalEarned: 0,
    sessionsCompleted: 0,
    pendingRequests: 0,
    rating: 4.8,
    acceptanceRate: 91
  })
  const [tutorName, setTutorName] = useState('Amara')

  useEffect(() => {
    getTutorDashboard()
      .then(data => {
        if (data.stats) setStats(data.stats)
        if (data.user) setTutorName(data.user.firstName)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">Good morning, {tutorName}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{stats.pendingRequests} new match requests waiting</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center text-sm font-medium text-teal-800">AK</div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            [`₦${stats.totalEarned.toLocaleString()}`, 'Earned this semester', '+₦3,000 this week'],
            [`${stats.rating}`, 'Average rating', '5 reviews'],
            [`${stats.sessionsCompleted}`, 'Sessions completed', '+4 this month'],
            [`${stats.acceptanceRate}%`, 'Acceptance rate', 'of requests']
          ].map(([v, l, d]) => (
            <div key={l} className="bg-white border border-gray-100 rounded-lg p-4">
              <p className="text-2xl font-medium text-gray-900 mb-1">{v}</p>
              <p className="text-xs text-gray-500">{l}</p>
              <p className="text-xs text-teal-600 mt-1">{d}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-900">Incoming requests</p>
              <span onClick={() => navigate('/tutor/requests')} className="text-xs text-blue-600 cursor-pointer">View all</span>
            </div>
            {requests.map(r => (
              !declined.includes(r.id) && (
                <div key={r.id} className="mb-3 last:mb-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">{r.initials}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.subject} · {r.type}</p>
                    </div>
                    <span className="text-xs bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full">{r.score}%</span>
                  </div>
                  {accepted.includes(r.id) ? (
                    <div className="text-xs text-center py-2 bg-teal-50 text-teal-800 rounded-lg">Accepted ✓</div>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setAccepted([...accepted, r.id])} className="flex-1 py-1.5 bg-teal-700 text-white text-xs rounded-lg hover:bg-teal-800">Accept</button>
                      <button onClick={() => setDeclined([...declined, r.id])} className="flex-1 py-1.5 border border-gray-200 text-gray-500 text-xs rounded-lg hover:bg-gray-50">Decline</button>
                    </div>
                  )}
                </div>
              )
            ))}
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Upcoming sessions</p>
            {sessions.map((s, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                <div className="bg-gray-50 rounded-lg px-2.5 py-1.5 text-center min-w-12">
                  <p className="text-xs text-gray-400">{s.day}</p>
                  <p className="text-sm font-medium text-gray-900">{s.time}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.course}</p>
                </div>
                <button className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${s.join ? 'bg-teal-700 text-white border-teal-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                  {s.join ? 'Join' : 'View'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Active learners</p>
            {learners.map((l, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">{l.initials}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{l.name}</p>
                  <p className="text-xs text-gray-500">{l.course} · {l.sessions} sessions</p>
                </div>
                <div className="w-20">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: l.progress + '%' }}></div>
                  </div>
                  <p className="text-xs text-gray-400 text-right">{l.progress}%</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Earnings & payout</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                [`₦${stats.totalEarned.toLocaleString()}`, 'Total earned'],
                ['₦4,500', 'Pending'],
                ['₦14,000', 'Paid out']
              ].map(([v, l]) => (
                <div key={l} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-base font-medium text-gray-900">{v}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{l}</p>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/tutor/earnings')}
              className="w-full py-2 border border-teal-600 text-teal-700 text-sm rounded-lg hover:bg-teal-50 transition-colors">
              Request payout
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}