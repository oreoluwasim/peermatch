import { useState } from 'react'
import TutorSidebar from '../components/TutorSidebar'
import { useAuth } from '../services/authContext'
import { useNavigate } from 'react-router-dom'

export default function TutorSettings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState({
    matchRequests: true,
    sessionReminders: true,
    payments: true,
    messages: false
  })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggle = (key) =>
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }))

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Settings</h1>
        <p className="text-sm text-gray-500 mb-6">Manage your account preferences</p>

        {/* Notification settings */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-4">Notifications</p>
          <div className="space-y-3">
            {[
              ['matchRequests', 'New match requests'],
              ['sessionReminders', 'Session reminders'],
              ['payments', 'Payment updates'],
              ['messages', 'New messages']
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-700">{label}</span>
                <button onClick={() => toggle(key)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    notifications[key] ? 'bg-teal-600' : 'bg-gray-200'
                  }`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                    notifications[key] ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Account */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-4">Account</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-700">Email</span>
              <span className="text-sm text-gray-500">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-700">Password</span>
              <button className="text-sm text-purple-600 hover:text-purple-800">Change password</button>
            </div>
          </div>
        </div>

        {/* Danger zone */}
        <div className="bg-white border border-red-100 rounded-xl p-5">
          <p className="text-sm font-medium text-red-700 mb-4">Danger zone</p>
          <button onClick={handleLogout}
            className="w-full py-2.5 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50 transition-colors">
            Sign out of PeerMatch
          </button>
        </div>
      </main>
    </div>
  )
}