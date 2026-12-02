
import { useState } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Mail,
  ShieldCheck,
  Trash2,
  X,
  Crown,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function Team() {
  const currentUser = JSON.parse(
    localStorage.getItem('pulseworksUser') || '{}'
  )

  const userStorageId =
    currentUser._id || currentUser.id || currentUser.email || 'guest'

  const teamStorageKey = `pulseworksTeam_${userStorageId}`

  const [members, setMembers] = useState(() => {
    const saved = localStorage.getItem(teamStorageKey)

    if (saved !== null) {
      try {
        return JSON.parse(saved)
      } catch {
        return []
      }
    }

    return [
      {
        id: `admin-${userStorageId}`,
        name: currentUser.name || 'Workspace Admin',
        email: currentUser.email || 'admin@pulseworks.com',
        role: 'Admin',
      },
    ]
  })

  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Member',
  })

  const saveMembers = (updatedMembers) => {
    setMembers(updatedMembers)
    localStorage.setItem(
      teamStorageKey,
      JSON.stringify(updatedMembers)
    )
  }

  const addMember = (e) => {
    e.preventDefault()

    const newMember = {
      id: `${Date.now()}`,
      ...formData,
    }

    saveMembers([...members, newMember])

    setFormData({
      name: '',
      email: '',
      role: 'Member',
    })

    setShowModal(false)
  }

  const removeMember = (id) => {
    if (!window.confirm('Are you sure you want to remove this member?')) {
      return
    }

    saveMembers(members.filter((member) => member.id !== id))
  }

  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const admins = members.filter(
    (member) => member.role === 'Admin'
  ).length

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader />

        <div className="p-5 md:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#E879A8] mb-2">
                WORKSPACE / TEAM
              </p>
              <h1 className="text-3xl font-bold">Team Management</h1>
              <p className="text-gray-400 mt-2">
                Manage your workspace members and their roles.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="flex items-center justify-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0] transition"
            >
              <UserPlus size={18} />
              Add Member
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <Users className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">Total Members</p>
              <h2 className="text-3xl font-bold mt-1">{members.length}</h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <ShieldCheck className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">Administrators</p>
              <h2 className="text-3xl font-bold mt-1">{admins}</h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <Users className="text-[#E879A8]" size={22} />
              <p className="text-gray-400 text-sm mt-4">Team Members</p>
              <h2 className="text-3xl font-bold mt-1">
                {members.length - admins}
              </h2>
            </div>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Workspace Members</h2>
              <p className="text-sm text-gray-500 mt-1">
                View and manage everyone in your workspace.
              </p>
            </div>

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

            <div className="space-y-3">
              {filteredMembers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users size={36} className="mx-auto mb-3" />
                  No team members found.
                </div>
              ) : (
                filteredMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10 rounded-xl p-4 hover:border-[#E879A8]/40 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#65334D] flex items-center justify-center text-[#F2A1C0] font-bold text-lg">
                        {member.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="font-semibold">{member.name}</h3>
                        <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                          <Mail size={13} />
                          {member.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span
                        className={`text-xs px-3 py-2 rounded-full flex items-center gap-2 ${
                          member.role === 'Admin'
                            ? 'bg-[#E879A8]/10 text-[#E879A8]'
                            : member.role === 'Manager'
                              ? 'bg-blue-500/10 text-blue-400'
                              : 'bg-white/10 text-gray-300'
                        }`}
                      >
                        {member.role === 'Admin' && <Crown size={13} />}
                        {member.role}
                      </span>

                      <button
                        onClick={() => removeMember(member.id)}
                        className="p-2 text-gray-500 hover:text-red-400 transition"
                        title="Remove member"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#171319] border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">Add Team Member</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Add a member to your workspace.
                </p>
              </div>

              <button onClick={() => setShowModal(false)}>
                <X className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={addMember} className="space-y-4">
              <div>
                <label className="text-sm text-gray-300">Full Name</label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter full name"
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-300">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter email address"
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-300">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full mt-2 bg-[#0B090C] border border-white/10 rounded-xl p-3 outline-none"
                >
                  <option value="Member">Member</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-[#E879A8] text-black font-semibold py-3 rounded-xl hover:bg-[#F2A1C0] transition"
              >
                Add Member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Team
