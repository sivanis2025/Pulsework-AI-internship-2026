
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Building2,
  ShieldCheck,
  Palette,
  LogOut,
  Save,
  Lock,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function Settings() {
  const navigate = useNavigate()

  const savedUser = JSON.parse(
    localStorage.getItem('pulseworksUser') || '{}'
  )

  const [profile, setProfile] = useState({
    name: savedUser.name || '',
    email: savedUser.email || '',
  })

  const [workspace, setWorkspace] = useState(() => {
    return localStorage.getItem('pulseworksWorkspace') || 'PulseWorks AI'
  })

  const [appearance, setAppearance] = useState(
    localStorage.getItem('pulseworksAppearance') || 'Dark'
  )

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  })

  const [message, setMessage] = useState('')

  const saveProfile = (e) => {
    e.preventDefault()

    const updatedUser = {
      ...savedUser,
      name: profile.name,
      email: profile.email,
    }

    localStorage.setItem('pulseworksUser', JSON.stringify(updatedUser))
    setMessage('Profile updated successfully!')
  }

  const saveWorkspace = (e) => {
    e.preventDefault()
    localStorage.setItem('pulseworksWorkspace', workspace)
    setMessage('Workspace settings saved!')
  }

  const saveAppearance = (value) => {
    setAppearance(value)
    localStorage.setItem('pulseworksAppearance', value)
    setMessage('Appearance preference saved!')
  }

  const updatePassword = (e) => {
    e.preventDefault()

    if (!passwords.current || !passwords.new || !passwords.confirm) {
      setMessage('Please fill in all password fields.')
      return
    }

    if (passwords.new !== passwords.confirm) {
      setMessage('New passwords do not match.')
      return
    }

    if (passwords.new.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (passwords.current !== savedUser.password) {
      setMessage('Current password is incorrect.')
      return
    }

    const updatedUser = {
      ...savedUser,
      password: passwords.new,
    }

    localStorage.setItem('pulseworksUser', JSON.stringify(updatedUser))

    setPasswords({ current: '', new: '', confirm: '' })
    setMessage('Password updated successfully!')
  }

  const handleLogout = () => {
    localStorage.removeItem('pulseworksLoggedIn')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader />

        <div className="p-5 md:p-8 space-y-8">

          <div>
            <p className="text-sm text-[#E879A8] mb-2">
              WORKSPACE / SETTINGS
            </p>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-gray-400 mt-2">
              Manage your account and workspace preferences.
            </p>
          </div>

          {message && (
            <div className="bg-[#E879A8]/10 border border-[#E879A8]/30 text-[#F2A1C0] rounded-xl p-4 flex justify-between">
              {message}
              <button onClick={() => setMessage('')}>×</button>
            </div>
          )}

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <User className="text-[#E879A8]" />
              <div>
                <h2 className="font-semibold text-lg">Profile Settings</h2>
                <p className="text-sm text-gray-500">
                  Update your personal information.
                </p>
              </div>
            </div>

            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400">Full Name</label>
                <input
                  required
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400">Email Address</label>
                <input
                  required
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                />
              </div>

              <button className="flex items-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0]">
                <Save size={17} />
                Save Profile
              </button>
            </form>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <Building2 className="text-[#E879A8]" />
              <div>
                <h2 className="font-semibold text-lg">Workspace Settings</h2>
                <p className="text-sm text-gray-500">
                  Customize your workspace name.
                </p>
              </div>
            </div>

            <form onSubmit={saveWorkspace} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400">Workspace Name</label>
                <input
                  required
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                />
              </div>

              <button className="bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0]">
                Save Workspace
              </button>
            </form>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <Palette className="text-[#E879A8]" />
              <div>
                <h2 className="font-semibold text-lg">Appearance</h2>
                <p className="text-sm text-gray-500">
                  Choose your preferred appearance.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              {['Dark', 'Light'].map((item) => (
                <button
                  key={item}
                  onClick={() => saveAppearance(item)}
                  className={`px-6 py-3 rounded-xl border transition ${
                    appearance === item
                      ? 'border-[#E879A8] bg-[#E879A8]/10 text-[#E879A8]'
                      : 'border-white/10 text-gray-400'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Currently saves your preference. Theme switching will be connected later.
            </p>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="text-[#E879A8]" />
              <div>
                <h2 className="font-semibold text-lg">Security Settings</h2>
                <p className="text-sm text-gray-500">
                  Update your account password.
                </p>
              </div>
            </div>

            <form onSubmit={updatePassword} className="space-y-4">
              {[
                { key: 'current', label: 'Current Password' },
                { key: 'new', label: 'New Password' },
                { key: 'confirm', label: 'Confirm New Password' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="text-sm text-gray-400">
                    {field.label}
                  </label>
                  <input
                    required
                    type="password"
                    value={passwords[field.key]}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        [field.key]: e.target.value,
                      })
                    }
                    className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                  />
                </div>
              ))}

              <button className="flex items-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0]">
                <Lock size={17} />
                Update Password
              </button>
            </form>
          </div>

          <div className="bg-[#171319] border border-red-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <LogOut className="text-red-400" />
              <div>
                <h2 className="font-semibold text-lg">Sign Out</h2>
                <p className="text-sm text-gray-500">
                  Sign out from your current workspace session.
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="mt-5 flex items-center gap-2 border border-red-500/30 text-red-400 px-5 py-3 rounded-xl hover:bg-red-500/10"
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </div>

        </div>
      </main>
    </div>
  )
}

export default Settings
