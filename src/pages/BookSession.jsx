import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { bookSession, initializePayment } from '../services/api'

const API = import.meta.env.VITE_API_URL
const times = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']
const SESSION_RATE = 1500

export default function BookSession() {
  const navigate = useNavigate()
  const [peers, setPeers] = useState([])
  const [loadingPeers, setLoadingPeers] = useState(true)
  const [selectedPeer, setSelectedPeer] = useState(null)
  const [subject, setSubject] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [format, setFormat] = useState('')
  const [booked, setBooked] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [payLoading, setPayLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`${API}/learner/sessions/book-options`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        setPeers(Array.isArray(data) ? data : [])
      })
      .catch(() => { })
      .finally(() => setLoadingPeers(false))
  }, [])

  const handleSelectPeer = (p) => {
    setSelectedPeer(p)
    setSubject('')
  }

  const handleBook = async () => {
    if (!selectedPeer || !subject.trim() || !date || !time || !format) return
    setLoading(true)
    setError('')
    try {
      const timeMap = {
        '9:00 AM': '09:00', '10:00 AM': '10:00', '11:00 AM': '11:00',
        '1:00 PM': '13:00', '2:00 PM': '14:00', '3:00 PM': '15:00',
        '4:00 PM': '16:00', '5:00 PM': '17:00'
      }
      const result = await bookSession({
        tutor_id: selectedPeer.id,
        subject: subject.trim(),
        scheduled_time: `${date}T${timeMap[time]}:00`,
        format: format
      })
      setSessionId(result.session_id)
      setBooked(true)
    } catch {
      setError('Could not book session. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePayNow = async () => {
    setPayLoading(true)
    try {
      const result = await initializePayment(sessionId, SESSION_RATE)
      window.location.href = result.authorization_url
    } catch {
      setError('Could not initialize payment. Please try again.')
    } finally {
      setPayLoading(false)
    }
  }

  const getSubjectOptions = (peer) => {
    let options = []

    // Parse courses (JSON array string)
    try {
      if (peer.courses) {
        const parsed = JSON.parse(peer.courses)
        options = Array.isArray(parsed) ? parsed : []
      }
    } catch { options = [] }

    // Parse expertise (could be plain string or JSON array)
    if (peer.expertise) {
      try {
        const parsed = JSON.parse(peer.expertise)
        if (Array.isArray(parsed)) {
          options = [...parsed, ...options]
        } else {
          options = [peer.expertise, ...options]
        }
      } catch {
        options = [peer.expertise, ...options]
      }
    }

    // deduplicate and clean
    return [...new Set(options)].filter(Boolean)
  }

  if (booked) return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <p className="text-lg font-medium text-gray-900 mb-1">Session booked!</p>
          <p className="text-sm text-gray-500 mb-6">
            Your session with {selectedPeer?.name} has been saved.
            Complete payment to confirm your slot.
          </p>

          <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4 text-left">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-900">Session payment</p>
              <span className="text-sm font-medium text-gray-900">₦{SESSION_RATE.toLocaleString()}</span>
            </div>
            <div className="text-xs text-gray-500 space-y-1 mb-4">
              <p>Peer: {selectedPeer?.name}</p>
              <p>Subject: {subject}</p>
              <p>Date: {date} at {time}</p>
              <p>Format: {format}</p>
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-lg mb-3">
                {error}
              </div>
            )}
            <button
              onClick={handlePayNow}
              disabled={payLoading}
              className="w-full py-2.5 bg-purple-700 text-white rounded-lg text-sm font-medium hover:bg-purple-800 disabled:opacity-40 transition-colors">
              {payLoading ? 'Redirecting to Paystack...' : '💳 Pay ₦1,500 now'}
            </button>
          </div>

          <button
            onClick={() => navigate('/sessions')}
            className="text-sm text-gray-400 hover:text-gray-600">
            Pay later — view sessions
          </button>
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

          {/* Peer selection */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Select peer</p>
            {loadingPeers ? (
              <p className="text-sm text-gray-400 text-center py-4">Loading your matches...</p>
            ) : peers.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500 mb-2">No accepted matches yet</p>
                <button onClick={() => navigate('/matches')}
                  className="text-sm text-purple-700 hover:underline">
                  Find matches first →
                </button>
              </div>
            ) : peers.map(p => {
              const isStudyPartner = p.match_type === 'study_partner'
              const initials = p.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
              return (
                <div key={p.id} onClick={() => handleSelectPeer(p)}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer mb-2 last:mb-0 transition-colors ${selectedPeer?.id === p.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-100 hover:border-gray-300'
                    }`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium text-white ${isStudyPartner ? 'bg-teal-500' : 'bg-purple-700'
                    }`}>
                    {initials}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-500">
                      {isStudyPartner ? 'Study Partner' : 'Tutor'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Subject — only show after peer selected */}
          {selectedPeer && (() => {
            const options = getSubjectOptions(selectedPeer)
            return (
              <div className="bg-white border border-gray-100 rounded-xl p-4">
                <p className="text-sm font-medium text-gray-900 mb-3">Subject</p>
                {options.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {options.map(opt => (
                        <button
                          key={opt}
                          onClick={() => setSubject(opt)}
                          className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${subject === opt
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'border-gray-200 text-gray-600 hover:border-purple-400'
                            }`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={subject}
                      onChange={e => setSubject(e.target.value)}
                      placeholder="Or type a custom subject..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500"
                    />
                  </>
                ) : (
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="e.g. Data Structures, Calculus II"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500"
                  />
                )}
              </div>
            )
          })()}

          {/* Date & time */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Date & time</p>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500 mb-3" />
            <div className="grid grid-cols-4 gap-2">
              {times.map(t => (
                <button key={t} onClick={() => setTime(t)}
                  className={`py-2 text-xs rounded-lg border transition-colors ${time === t
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'border-gray-200 text-gray-600 hover:border-purple-400'
                    }`}>{t}</button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Format</p>
            <div className="flex gap-3">
              {['Online', 'In-person'].map(f => (
                <button key={f} onClick={() => setFormat(f)}
                  className={`flex-1 py-2.5 text-sm rounded-lg border transition-colors ${format === f
                      ? 'bg-purple-700 text-white border-purple-700'
                      : 'border-gray-200 text-gray-600 hover:border-purple-400'
                    }`}>{f}</button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center justify-between">
            <p className="text-sm text-gray-600">Session fee</p>
            <p className="text-sm font-medium text-gray-900">₦1,500</p>
          </div>

          <button
            disabled={!selectedPeer || !subject.trim() || !date || !time || !format || loading}
            onClick={handleBook}
            className="w-full py-2.5 bg-purple-700 text-white rounded-lg text-sm font-medium hover:bg-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            {loading ? 'Booking...' : 'Confirm booking →'}
          </button>
        </div>
      </main>
    </div>
  )
}