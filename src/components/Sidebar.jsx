
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  FileText,
  Bell,
  Settings,
  LogOut,
  X
} from 'lucide-react'

const menuItems = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', path: '/dashboard/projects', icon: FolderKanban },
  { name: 'My Tasks', path: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Team', path: '/dashboard/team', icon: Users },
  { name: 'Documents', path: '/dashboard/documents', icon: FileText },
  { name: 'Notifications', path: '/dashboard/notifications', icon: Bell },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[#171319] transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <h1 className="text-2xl font-bold text-white">
            Pulse<span className="text-[#E879A8]">Works</span>
          </h1>

          <button onClick={onClose} className="text-gray-400 lg:hidden">
            <X size={22} />
          </button>
        </div>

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

        <div className="mt-auto space-y-2 border-t border-white/10 p-4">
          <NavLink
            to="/dashboard/settings"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <LogOut size={19} />
            Sign Out
          </NavLink>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
