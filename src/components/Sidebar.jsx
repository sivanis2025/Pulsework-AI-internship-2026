
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Bell,
  Settings,
  LogOut,
  X,
  Sparkles,
  UserCog,
} from 'lucide-react'

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate()

  // Get logged-in user
  let user = {}

  try {
    user = JSON.parse(localStorage.getItem('pulseworksUser') || '{}')
  } catch {
    user = {}
  }

  const role = user.role

  // Common navigation
  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', path: '/dashboard/projects', icon: FolderKanban },
    { name: 'My Tasks', path: '/dashboard/tasks', icon: CheckSquare },
  ]

  // Admin and Manager navigation
  if (role === 'Admin' || role === 'Manager') {
    menuItems.push({
      name: 'Team',
      path: '/dashboard/team',
      icon: Users,
    })
  }

  // Admin-only navigation
  if (role === 'Admin') {
    menuItems.push({
      name: 'User Management',
      path: '/dashboard/users',
      icon: UserCog,
    })
  }

  // Common navigation continued
  menuItems.push(
    {
      name: 'Notifications',
      path: '/dashboard/notifications',
      icon: Bell,
    },
    {
      name: 'AI Assistant',
      path: '/dashboard/ai-assistant',
      icon: Sparkles,
    }
  )

  // Sign out
  const handleLogout = () => {
    localStorage.removeItem('pulseworksToken')
    localStorage.removeItem('pulseworksUser')
    localStorage.removeItem('pulseworksRefreshToken')

    onClose?.()
    navigate('/login')
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[#171319] transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <h1 className="text-2xl font-bold text-white">
            Pulse<span className="text-[#E879A8]">Works</span>
          </h1>

          <button
            onClick={onClose}
            className="text-gray-400 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* User Role */}
        <div className="mx-4 mt-5 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-sm font-medium text-white">
            {user.name || 'Workspace User'}
          </p>
          <p className="mt-1 text-xs text-[#E879A8]">
            {role || 'Member'}
          </p>
        </div>

        {/* Navigation */}
        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#E879A8]/15 text-[#E879A8]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Bottom Navigation */}
        <div className="mt-auto space-y-2 border-t border-white/10 p-4">
          <NavLink
            to="/dashboard/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
