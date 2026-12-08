
import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Users,
  ShieldCheck,
  UserCog,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const API_URL = 'http://localhost:5000/api'

function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const token = localStorage.getItem('pulseworksToken')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setUsers(response.data.users || [])
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load users. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId)
      setError('')
      setSuccess('')

      const response = await axios.put(
        `${API_URL}/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user._id === userId
            ? { ...user, role: response.data.user?.role || newRole }
            : user
        )
      )

      setSuccess('User role updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update user role.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase()

    return (
      user.name?.toLowerCase().includes(searchValue) ||
      user.email?.toLowerCase().includes(searchValue) ||
      user.role?.toLowerCase().includes(searchValue)
    )
  })

  const adminCount = users.filter((user) => user.role === 'Admin').length
  const managerCount = users.filter((user) => user.role === 'Manager').length
  const memberCount = users.filter((user) => user.role === 'Member').length

  const getRoleStyle = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/20'
      case 'Manager':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/20'
      default:
        return 'bg-[#E879A8]/15 text-[#E879A8] border-[#E879A8]/20'
    }
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen lg:ml-64">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <div className="p-5 md:p-8">
          {/* Page Heading */}
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2">
              <UserCog className="text-[#E879A8]" size={22} />
              <span className="text-sm font-medium text-[#E879A8]">
                ADMINISTRATION
              </span>
            </div>

            <h1 className="text-3xl font-bold text-white">
              User Management
            </h1>

            <p className="mt-2 text-gray-400">
              Manage workspace users, permissions and roles.
            </p>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#171319] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">Total Users</p>
                <Users className="text-[#E879A8]" size={21} />
              </div>
              <h2 className="mt-3 text-3xl font-bold">{users.length}</h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#171319] p-5">
              <p className="text-sm text-gray-400">Administrators</p>
              <h2 className="mt-3 text-3xl font-bold text-purple-300">
                {adminCount}
              </h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#171319] p-5">
              <p className="text-sm text-gray-400">Managers</p>
              <h2 className="mt-3 text-3xl font-bold text-blue-300">
                {managerCount}
              </h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#171319] p-5">
              <p className="text-sm text-gray-400">Members</p>
              <h2 className="mt-3 text-3xl font-bold text-[#E879A8]">
                {memberCount}
              </h2>
            </div>
          </div>

          {/* User Table */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#171319]">
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">Workspace Users</h2>
                <p className="mt-1 text-sm text-gray-500">
                  View users and manage their access levels.
                </p>
              </div>

              <button
                onClick={fetchUsers}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            {/* Search */}
            <div className="border-b border-white/10 p-5">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B090C] px-4 py-3">
                <Search size={18} className="text-gray-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email or role..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-12 text-center text-gray-400">
                  Loading users...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                  No users found.
                </div>
              ) : (
                <table className="w-full min-w-[700px] text-left">
                  <thead className="border-b border-white/10 bg-white/[0.02]">
                    <tr className="text-xs uppercase tracking-wider text-gray-500">
                      <th className="px-6 py-4 font-medium">User</th>
                      <th className="px-6 py-4 font-medium">Email</th>
                      <th className="px-6 py-4 font-medium">Current Role</th>
                      <th className="px-6 py-4 font-medium">Change Role</th>
                      <th className="px-6 py-4 font-medium">Joined</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((user) => {
                      const isCurrentUser =
                        user._id ===
                        JSON.parse(
                          localStorage.getItem('pulseworksUser') || '{}'
                        )._id

                      return (
                        <tr
                          key={user._id}
                          className="transition hover:bg-white/[0.02]"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E879A8]/15 font-semibold text-[#E879A8]">
                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                              </div>
                              <div>
                                <p className="font-medium text-white">
                                  {user.name}
                                  {isCurrentUser && (
                                    <span className="ml-2 text-xs text-gray-500">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-gray-500">
                                  ID: {user._id.slice(-6)}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-400">
                            {user.email}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-medium ${getRoleStyle(user.role)}`}
                            >
                              {user.role}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <select
                              value={user.role}
                              disabled={isCurrentUser || updatingId === user._id}
                              onChange={(e) =>
                                handleRoleChange(user._id, e.target.value)
                              }
                              className="rounded-lg border border-white/10 bg-[#0B090C] px-3 py-2 text-sm text-white outline-none focus:border-[#E879A8] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <option value="Admin">Admin</option>
                              <option value="Manager">Manager</option>
                              <option value="Member">Member</option>
                            </select>

                            {updatingId === user._id && (
                              <span className="ml-2 text-xs text-gray-500">
                                Updating...
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : '—'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="border-t border-white/10 px-5 py-4 text-sm text-gray-500">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          </div>

          {/* Permission Note */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#E879A8]/15 bg-[#E879A8]/5 p-4">
            <ShieldCheck className="mt-0.5 shrink-0 text-[#E879A8]" size={20} />
            <div>
              <p className="text-sm font-medium text-white">
                Role-Based Access Control
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-400">
                Only administrators can manage user roles. Users cannot change
                their own roles. Changes are enforced by the backend API.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default UserManagement
