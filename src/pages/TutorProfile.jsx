import { useState, useEffect } from 'react'
import TutorSidebar from '../components/TutorSidebar'
import { useAuth } from '../services/authContext'
import { getTutorDashboard } from '../services/api'

export default function TutorProfile() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getTutorDashboard()
      .then(data => setStats(data.stats))
      .catch(() => {})
  }, [])

  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase()

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">
        <h1 className="text-xl font-medium text-gray-900 mb-1">My profile</h1>
        <p className="text-sm text-gray-500 mb-6">Your public tutor profile visible to learners</p>

        {/* Avatar & name */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 mb-4 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center text-xl font-medium text-teal-800">
            {initials}
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">{fullName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
              user?.isVerifiedTutor
                ? 'bg-teal-50 text-teal-700'
                : 'bg-amber-50 text-amber-700'
            }`}>
              {user?.isVerifiedTutor ? 'Verified tutor' : 'Pending verification'}
            </span>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              [stats.sessionsCompleted, 'Sessions completed'],
              [stats.rating, 'Average rating'],
              [`${stats.acceptanceRate}%`, 'Acceptance rate']
            ].map(([v, l]) => (
              <div key={l} className="bg-white border border-gray-100 rounded-xl p-4 text-center">
                <p className="text-2xl font-medium text-gray-900">{v}</p>
                <p className="text-xs text-gray-500 mt-1">{l}</p>
              </div>
            ))}
          </div>
        )}

        {/* Info */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-4">Account details</p>
          <div className="space-y-3">
            {[
              ['Full name', fullName],
              ['Email', user?.email],
              ['Role', 'Tutor'],
              ['Verification', user?.isVerifiedTutor ? 'Verified' : 'Pending']
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}