import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminSettings() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">
        <h1 className="text-xl font-medium text-gray-900 mb-1">System settings</h1>
        <p className="text-sm text-gray-500 mb-6">Manage your admin session and account</p>

        {/* Account info */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-4">Admin account</p>
          <div className="space-y-3">
            {[
              ['Name', `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Admin'],
              ['Email', user?.email || '—'],
              ['Role', 'Administrator'],
              ['Institution', 'Nile University of Nigeria'],
            ].map(([label, value]) => (
              <div key={label}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System info */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-4">System information</p>
          <div className="space-y-3">
            {[
              ['Platform', 'PeerMatch v1.0'],
              ['Backend', 'FastAPI + SQLite'],
              ['ML Engine', 'Cosine similarity'],
              ['AI Bot', 'Gemini 2.5 Flash + ChromaDB'],
              ['Payments', 'Paystack (test mode)'],
            ].map(([label, value]) => (
              <div key={label}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sign out */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-1">Session</p>
          <p className="text-xs text-gray-500 mb-4">
            You are currently signed in as an administrator.
            Signing out will clear your session and return you to the login page.
          </p>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
            Sign out
          </button>
        </div>

      </main>
    </div>
  )
}