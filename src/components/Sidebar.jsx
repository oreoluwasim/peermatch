import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../services/authContext'

const learnerNav = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Find a match', path: '/matches' },
  { label: 'Sessions', path: '/sessions' },
  { label: 'Study requests', path: '/requests' },
  { label: 'Messages', path: '/messages' },
  { label: 'Support', path: '/support' },
  { label: 'AI study bot', path: '/ai-bot' },
  { label: 'Materials', path: '/materials' },
  { label: 'My profile', path: '/profile' },
  { label: 'Report issue', path: '/report' },
  { label: 'Settings', path: '/settings' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useAuth()

  const firstName = user?.firstName || 'Learner'
  const lastName = user?.lastName || ''
  const fullName = `${firstName} ${lastName}`.trim()
  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase()

  return (
    <aside className="w-48 bg-white border-r border-gray-100 flex flex-col min-h-screen">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-700"></div>
          <span className="font-medium text-sm">PeerMatch</span>
        </div>
        <p className="text-xs text-gray-400 mt-1 pl-4">Nile University</p>
      </div>

      <nav className="flex-1 py-3">
        {learnerNav.map(item => (
          <button key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full text-left px-4 py-2 text-sm transition-colors ${pathname === item.path
              ? 'bg-purple-50 text-purple-900 font-medium border-l-2 border-purple-700'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
            {initials}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-900">{fullName}</p>
            <p className="text-xs text-gray-400">Learner</p>
          </div>
        </div>
      </div>
    </aside>
  )
}