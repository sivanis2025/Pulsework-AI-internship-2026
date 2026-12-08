
import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Users,
  Search,
  Mail,
  ShieldCheck,
  Crown,
  RefreshCw,
  AlertCircle,
  UserCog,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const API_URL = 'http://localhost:5000/api'

function Team() {
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentUser = JSON.parse(
    localStorage.getItem('pulseworksUser') || '{}'
  )

  const fetchMembers = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('pulseworksToken')

      const response = await axios.get(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setMembers(response.data.users || [])
    } catch (err) {
      console.error('Fetch team members error:', err)

      setError(
        err.response?.data?.message ||
          'Unable to load workspace members. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [])

  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const admins = members.filter(
    (member) => member.role === 'Admin'
  ).length

  const managers = members.filter(
    (member) => member.role === 'Manager'
  ).length

  const regularMembers = members.filter(
    (member) => member.role === 'Member'
  ).length

  const getRoleStyle = (role) => {
    if (role === 'Admin') {
      return 'bg-[#E879A8]/10 text-[#E879A8]'
    }

    if (role === 'Manager') {
      return 'bg-blue-500/10 text-blue-400'
    }

    return 'bg-white/10 text-gray-300'
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="p-5 md:p-8 space-y-8">

          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#E879A8] mb-2">
                WORKSPACE / TEAM
              </p>

              <h1 className="text-3xl font-bold">
                Team Management
              </h1>

              <p className="text-gray-400 mt-2">
                View registered workspace members and their roles.
              </p>
            </div>

            <button
              onClick={fetchMembers}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0] transition disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh Members
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <Users className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">
                Total Users
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {members.length}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <Crown className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">
                Administrators
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {admins}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <ShieldCheck className="text-blue-400" size={22} />
              <p className="text-gray-400 text-sm mt-4">
                Managers
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {managers}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <UserCog className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">
                Team Members
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {regularMembers}
              </h2>
            </div>

          </div>

          {/* Workspace Members */}
          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">

            <div>
              <h2 className="text-xl font-semibold">
                Registered Workspace Users
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                These users are fetched directly from your database.
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search
                className="absolute left-3 top-3 text-gray-500"
                size={18}
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or role..."
                className="w-full bg-[#0B090C] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#E879A8]"
              />
            </div>

            {/* Loading */}
            {loading && (
              <div className="text-center py-12 text-gray-400">
                <RefreshCw
                  size={30}
                  className="mx-auto mb-3 animate-spin text-[#E879A8]"
                />
                Loading registered users...
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="text-center py-10">
                <AlertCircle
                  size={36}
                  className="mx-auto mb-3 text-red-400"
                />

                <p className="text-red-400">{error}</p>

                <button
                  onClick={fetchMembers}
                  className="mt-4 px-5 py-2 rounded-xl bg-[#E879A8] text-black font-semibold"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Members List */}
            {!loading && !error && (
              <div className="space-y-3">

                {filteredMembers.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users
                      size={36}
                      className="mx-auto mb-3"
                    />

                    {members.length === 0
                      ? 'No registered users found.'
                      : 'No users match your search.'}
                  </div>
                ) : (
                  filteredMembers.map((member) => {
                    const isCurrentUser =
                      String(member._id) ===
                      String(currentUser._id || currentUser.id)

                    return (
                      <div
                        key={member._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10 rounded-xl p-4 hover:border-[#E879A8]/40 transition"
                      >

                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 shrink-0 rounded-full bg-[#65334D] flex items-center justify-center text-[#F2A1C0] font-bold text-lg">
                            {(member.name || '?')
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold">
                                {member.name}
                              </h3>

                              {isCurrentUser && (
                                <span className="text-xs text-[#E879A8]">
                                  You
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                              <Mail size={13} />
                              {member.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <span
                            className={`text-xs px-3 py-2 rounded-full flex items-center gap-2 ${getRoleStyle(member.role)}`}
                          >
                            {member.role === 'Admin' && (
                              <Crown size={13} />
                            )}

                            {member.role === 'Manager' && (
                              <ShieldCheck size={13} />
                            )}

                            {member.role === 'Member' && (
                              <UserCog size={13} />
                            )}

                            {member.role}
                          </span>
                        </div>

                      </div>
                    )
                  })
                )}

              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  )
}

export default Team
