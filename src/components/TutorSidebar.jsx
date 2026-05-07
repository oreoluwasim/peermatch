import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../services/authContext'

const nav = [
  { label: 'Dashboard', path: '/tutor' },
  { label: 'Match requests', path: '/tutor/requests' },
  { label: 'Sessions', path: '/tutor/sessions' },
  { label: 'Messages', path: '/messages' },
  { label: 'Support', path: '/support' },
  { label: 'My learners', path: '/tutor/learners' },
  { label: 'Earnings', path: '/tutor/earnings' },
  { label: 'My profile', path: '/tutor/profile' },
  { label: 'Report issue', path: '/report' },
  { label: 'Settings', path: '/tutor/settings' },
]

export default function TutorSidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useAuth()

  const firstName = user?.firstName || 'Tutor'
  const lastName = user?.lastName || ''
  const fullName = `${firstName} ${lastName}`.trim()
  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase()
  const isVerified = user?.isVerifiedTutor || false

  return (
    <aside className="w-48 bg-white border-r border-gray-100 flex flex-col min-h-screen">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-teal-700"></div>
          <span className="font-medium text-sm">PeerMatch</span>
        </div>
        <p className="text-xs text-gray-400 mt-1 pl-4">Nile University</p>
      </div>

      {/* Verified badge — only shows if actually verified */}
      {isVerified ? (
        <div className="mx-3 mt-3 mb-1 flex items-center gap-1.5 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5">
          <div className="w-2 h-2 rounded-full bg-teal-600"></div>
          <span className="text-xs text-teal-800 font-medium">Verified tutor</span>
        </div>
      ) : (
        <button
          onClick={() => navigate('/tutor/verify')}
          className="mx-3 mt-3 mb-1 flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 hover:bg-amber-100 transition-colors w-auto"
        >
          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
          <span className="text-xs text-amber-800 font-medium">Get verified →</span>
        </button>
      )}

      <nav className="flex-1 py-2">
        {nav.map(item => (
          <button key={item.path} onClick={() => navigate(item.path)}
            className={`w-full text-left px-4 py-2 text-sm transition-colors ${pathname === item.path
              ? 'bg-teal-50 text-teal-900 font-medium border-l-2 border-teal-700'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center text-xs font-medium text-teal-800">
            {initials}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-900">{fullName}</p>
            <p className="text-xs text-gray-400">Tutor</p>
          </div>
        </div>
      </div>
    </aside>
  )
}