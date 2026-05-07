import { useNavigate, useLocation } from 'react-router-dom'

const nav = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'User management', path: '/admin/users' },
  { label: 'Tutor approvals', path: '/admin/approvals' },
  { label: 'Disputes', path: '/admin/disputes' },
  { label: 'Support inbox', path: '/admin/support' },
  { label: 'System settings', path: '/admin/settings' },
]

export default function AdminSidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <aside className="w-48 bg-white border-r border-gray-100 flex flex-col min-h-screen">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-600"></div>
          <span className="font-medium text-sm">PeerMatch</span>
        </div>
        <p className="text-xs text-gray-400 mt-1 pl-4">Admin panel</p>
      </div>
      <nav className="flex-1 py-3">
        {nav.map(item => (
          <button key={item.path} onClick={() => navigate(item.path)}
            className={`w-full text-left px-4 py-2 text-sm transition-colors ${pathname === item.path
                ? 'bg-red-50 text-red-900 font-medium border-l-2 border-red-600'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-100">
        <p className="text-xs font-medium text-gray-900">Admin</p>
        <p className="text-xs text-gray-400">Nile University</p>
      </div>
    </aside>
  )
}