import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  Users, Search, Mail, ShieldCheck, Crown, RefreshCw, AlertCircle,
  UserPlus, Trash2, Plus, X, UserRound, CheckCircle2,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const API_URL = 'http://localhost:5000/api'

function Team() {
  const [teams, setTeams] = useState([])
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [teamName, setTeamName] = useState('')
  const [description, setDescription] = useState('')
  const [managerId, setManagerId] = useState('')
  const [memberSelections, setMemberSelections] = useState({})
  const [managerSelections, setManagerSelections] = useState({})
  const [saving, setSaving] = useState(false)

  let currentUser = {}
  try {
    currentUser = JSON.parse(localStorage.getItem('pulseworksUser') || '{}')
  } catch {
    currentUser = {}
  }

  const role = currentUser.role
  const isAdmin = role === 'Admin'
  const canManage = isAdmin || role === 'Manager'
  const token = localStorage.getItem('pulseworksToken')
  const headers = { Authorization: `Bearer ${token}` }

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const [teamResponse, userResponse] = await Promise.all([
        axios.get(`${API_URL}/teams`, { headers }),
        canManage ? axios.get(`${API_URL}/users`, { headers }) : Promise.resolve({ data: { users: [] } }),
      ])
      setTeams(teamResponse.data.teams || [])
      setUsers(userResponse.data.users || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load team information. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [token, canManage])

  useEffect(() => { fetchData() }, [fetchData])

  const runAction = async (action, successMessage) => {
    try {
      setSaving(true)
      setNotice('')
      setError('')
      await action()
      setNotice(successMessage)
      await fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'The operation could not be completed.')
    } finally {
      setSaving(false)
    }
  }

  const createTeam = (event) => {
    event.preventDefault()
    if (!teamName.trim()) return setError('Enter a team name.')
    runAction(
      () => axios.post(`${API_URL}/teams`, { name: teamName.trim(), description: description.trim(), managerId: managerId || undefined }, { headers }),
      'Team created successfully.'
    ).then(() => { setTeamName(''); setDescription(''); setManagerId('') })
  }

  const addMember = (teamId) => {
    const memberId = memberSelections[teamId]
    if (!memberId) return setError('Select a Member to add.')
    runAction(
      () => axios.post(`${API_URL}/teams/${teamId}/members`, { memberIds: [memberId] }, { headers }),
      'Member added to the team.'
    ).then(() => setMemberSelections((old) => ({ ...old, [teamId]: '' })))
  }

  const appointManager = (teamId) => {
    const selected = managerSelections[teamId]
    if (!selected) return setError('Select a Manager first.')
    runAction(
      () => axios.put(`${API_URL}/teams/${teamId}/manager`, { managerId: selected }, { headers }),
      'Team Manager updated successfully.'
    ).then(() => setManagerSelections((old) => ({ ...old, [teamId]: '' })))
  }

  const removeMember = (teamId, memberId) => {
    if (!window.confirm('Remove this Member from the team?')) return
    runAction(
      () => axios.delete(`${API_URL}/teams/${teamId}/members/${memberId}`, { headers }),
      'Member removed from the team.'
    )
  }

  const deleteTeam = (teamId) => {
    if (!window.confirm('Delete this team? Its users will become unassigned Members.')) return
    runAction(
      () => axios.delete(`${API_URL}/teams/${teamId}`, { headers }),
      'Team deleted.'
    )
  }

  const getRoleStyle = (userRole) => {
    if (userRole === 'Admin') return 'bg-[#E879A8]/10 text-[#E879A8]'
    if (userRole === 'Manager') return 'bg-blue-500/10 text-blue-400'
    return 'bg-white/10 text-gray-300'
  }

  const filteredTeams = teams.filter((team) =>
    `${team.name} ${team.description || ''} ${team.manager?.name || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  const availableMembers = users.filter((user) => user.role === 'Member' && !user.teamId)
  const availableManagers = users.filter((user) => user.role === 'Member' || user.role === 'Manager')

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="md:ml-64 min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        <div className="p-5 md:p-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#E879A8] mb-2">WORKSPACE / TEAM</p>
              <h1 className="text-3xl font-bold">Team Management</h1>
              <p className="text-gray-400 mt-2">
                {isAdmin ? 'Create teams, appoint Managers and organize Members.' : role === 'Manager' ? 'Manage your assigned team and its Members.' : 'View your team and its Members.'}
              </p>
            </div>
            <button onClick={fetchData} disabled={loading} className="flex items-center justify-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0] disabled:opacity-50">
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>

          {notice && <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 p-3 flex items-center gap-2"><CheckCircle2 size={18}/>{notice}</div>}
          {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 p-3 flex items-center gap-2"><AlertCircle size={18}/>{error}<button className="ml-auto" onClick={() => setError('')}><X size={16}/></button></div>}

          {isAdmin && (
            <form onSubmit={createTeam} className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2"><Plus className="text-[#E879A8]" size={20}/><h2 className="text-lg font-semibold">Create a Team</h2></div>
              <div className="grid md:grid-cols-2 gap-3">
                <input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Team name" maxLength={80} className="bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#E879A8]"/>
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)" maxLength={500} className="bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#E879A8]"/>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <select value={managerId} onChange={(e) => setManagerId(e.target.value)} className="flex-1 bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 text-gray-300">
                  <option value="">Assign Manager later (optional)</option>
                  {availableManagers.map((user) => <option key={user._id} value={user._id}>{user.name} ({user.email})</option>)}
                </select>
                <button disabled={saving} className="bg-[#E879A8] text-black font-semibold rounded-xl px-6 py-3 disabled:opacity-50">Create Team</button>
              </div>
              <p className="text-xs text-gray-500">Selecting an unassigned Member here appoints them as the team's Manager.</p>
            </form>
          )}

          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-500" size={18}/>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search teams..." className="w-full bg-[#171319] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#E879A8]"/>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400"><RefreshCw className="mx-auto mb-3 animate-spin text-[#E879A8]" size={30}/>Loading teams...</div>
          ) : filteredTeams.length === 0 ? (
            <div className="bg-[#171319] border border-white/10 rounded-2xl text-center py-14 text-gray-400"><Users className="mx-auto mb-3" size={36}/>{teams.length ? 'No teams match your search.' : 'No team has been assigned to you yet.'}</div>
          ) : filteredTeams.map((team) => (
            <section key={team._id} className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{team.name}</h2>
                  {team.description && <p className="text-sm text-gray-400 mt-1">{team.description}</p>}
                  <p className="text-xs text-gray-500 mt-2">{team.members?.length || 0} team member(s)</p>
                </div>
                {isAdmin && <button onClick={() => deleteTeam(team._id)} disabled={saving} className="self-start flex items-center gap-2 text-red-400 hover:text-red-300 text-sm"><Trash2 size={16}/> Delete team</button>}
              </div>

              <div className="rounded-xl border border-white/10 p-4">
                <p className="text-xs uppercase tracking-wider text-gray-500 mb-3">Team Manager</p>
                {team.manager ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/15 text-blue-300 flex items-center justify-center"><ShieldCheck size={19}/></div>
                    <div><p className="font-medium">{team.manager.name}</p><p className="text-sm text-gray-500">{team.manager.email}</p></div>
                    <span className="ml-auto text-xs rounded-full px-3 py-1 bg-blue-500/10 text-blue-300">Manager</span>
                  </div>
                ) : <p className="text-sm text-gray-500">No Manager appointed yet.</p>}
                {isAdmin && (
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <select value={managerSelections[team._id] || ''} onChange={(e) => setManagerSelections((old) => ({ ...old, [team._id]: e.target.value }))} className="flex-1 bg-[#0B090C] border border-white/10 rounded-xl px-3 py-2 text-sm text-gray-300">
                      <option value="">Choose a Manager</option>
                      {availableManagers.map((user) => <option key={user._id} value={user._id}>{user.name} ({user.role})</option>)}
                    </select>
                    <button onClick={() => appointManager(team._id)} disabled={saving || !managerSelections[team._id]} className="rounded-xl px-4 py-2 bg-white/10 hover:bg-white/15 text-sm disabled:opacity-40">Appoint Manager</button>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Members</h3><span className="text-xs text-gray-500">{team.members?.length || 0} assigned</span></div>
                <div className="space-y-2">
                  {(team.members || []).map((member) => (
                    <div key={member._id} className="flex items-center gap-3 border border-white/10 rounded-xl p-3">
                      <div className="w-9 h-9 rounded-full bg-[#65334D] text-[#F2A1C0] flex items-center justify-center font-semibold">{member.name?.charAt(0)?.toUpperCase() || <UserRound size={16}/>}</div>
                      <div className="min-w-0"><p className="font-medium truncate">{member.name}</p><p className="text-xs text-gray-500 flex items-center gap-1"><Mail size={12}/>{member.email}</p></div>
                      <span className={`ml-auto text-xs rounded-full px-3 py-1 ${getRoleStyle(member.role)}`}>{member.role}</span>
                      {canManage && <button onClick={() => removeMember(team._id, member._id)} disabled={saving} title="Remove member" className="text-gray-500 hover:text-red-400 p-1"><Trash2 size={16}/></button>}
                    </div>
                  ))}
                  {(team.members || []).length === 0 && <p className="text-sm text-gray-500 py-3">No Members added yet.</p>}
                </div>
              </div>

              {canManage && (
                <div className="flex flex-col sm:flex-row gap-2 border-t border-white/10 pt-4">
                  <select value={memberSelections[team._id] || ''} onChange={(e) => setMemberSelections((old) => ({ ...old, [team._id]: e.target.value }))} className="flex-1 bg-[#0B090C] border border-white/10 rounded-xl px-3 py-2 text-sm text-gray-300">
                    <option value="">Select an unassigned Member</option>
                    {availableMembers.map((user) => <option key={user._id} value={user._id}>{user.name} ({user.email})</option>)}
                  </select>
                  <button onClick={() => addMember(team._id)} disabled={saving || !memberSelections[team._id]} className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 bg-[#E879A8] text-black font-semibold text-sm disabled:opacity-40"><UserPlus size={16}/> Add Member</button>
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}

export default Team
