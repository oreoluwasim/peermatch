import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { bookSession, getMatches } from '../services/api'

const times = ['9:00 AM','10:00 AM','11:00 AM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM']

export default function BookSession() {
  const navigate = useNavigate()
  const [tutors, setTutors] = useState([])
  const [loadingTutors, setLoadingTutors] = useState(true)
  const [tutor, setTutor] = useState(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [format, setFormat] = useState('')
  const [booked, setBooked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getMatches()
      .then(data => {
        const matches = data.matches || []
        // Map matches to tutor options
        setTutors(matches.map(m => ({
          id: m.tutor_id,
          name: m.name,
          initials: m.initials,
          subject: m.top_subject || m.expertise_list?.[0] || 'General',
          score: m.compatibility_score
        })))
      })
      .catch(() => {})
      .finally(() => setLoadingTutors(false))
  }, [])

  const handleBook = async () => {
    if (!tutor || !date || !time || !format) return
    setLoading(true)
    setError('')
    try {
      const selectedTutor = tutors.find(t => t.id === tutor)
      const timeMap = {
        '9:00 AM': '09:00', '10:00 AM': '10:00', '11:00 AM': '11:00',
        '1:00 PM': '13:00', '2:00 PM': '14:00', '3:00 PM': '15:00',
        '4:00 PM': '16:00', '5:00 PM': '17:00'
      }
      const scheduledTime = `${date}T${timeMap[time]}:00`
      await bookSession({
        tutor_id: tutor,
        subject: selectedTutor?.subject,
        scheduled_time: scheduledTime,
        format: format
      })
      setBooked(true)
    } catch (err) {
      setError('Could not book session. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (booked) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
          </div>
          <p className="text-lg font-medium text-gray-900 mb-1">Session booked!</p>
          <p className="text-sm text-gray-500 mb-6">
            Your session with {tutors.find(t => t.id === tutor)?.name} has been saved.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/sessions')}
              className="bg-purple-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-800">
              View sessions
            </button>
            <button onClick={() => navigate('/dashboard')}
              className="border border-gray-200 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">
              Dashboard
            </button>
          </div>
        </div>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Book a session</h1>
        <p className="text-sm text-gray-500 mb-6">
          Schedule a study session with one of your matched peers
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="max-w-lg space-y-4">
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Select tutor</p>
            {loadingTutors ? (
              <p className="text-sm text-gray-400 text-center py-4">Loading your matches...</p>
            ) : tutors.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500 mb-2">No matches yet</p>
                <button onClick={() => navigate('/matches')}
                  className="text-sm text-purple-700 hover:underline">
                  Find matches first →
                </button>
              </div>
            ) : tutors.map(t => (
              <div key={t.id} onClick={() => setTutor(t.id)}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer mb-2 last:mb-0 transition-colors ${
                  tutor === t.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-100 hover:border-gray-300'
                }`}>
                <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                  {t.initials}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.subject}</p>
                </div>
                <span className="text-xs bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full">
                  {t.score}% match
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Date & time</p>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500 mb-3" />
            <div className="grid grid-cols-4 gap-2">
              {times.map(t => (
                <button key={t} onClick={() => setTime(t)}
                  className={`py-2 text-xs rounded-lg border transition-colors ${
                    time === t
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'border-gray-200 text-gray-600 hover:border-purple-400'
                  }`}>{t}</button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Format</p>
            <div className="flex gap-3">
              {['Online', 'In-person'].map(f => (
                <button key={f} onClick={() => setFormat(f)}
                  className={`flex-1 py-2.5 text-sm rounded-lg border transition-colors ${
                    format === f
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'border-gray-200 text-gray-600 hover:border-purple-400'
                  }`}>{f}</button>
              ))}
            </div>
          </div>

          <button
            disabled={!tutor || !date || !time || !format || loading}
            onClick={handleBook}
            className="w-full py-2.5 bg-purple-700 text-white rounded-lg text-sm font-medium hover:bg-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            {loading ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </main>
    </div>
  )
}