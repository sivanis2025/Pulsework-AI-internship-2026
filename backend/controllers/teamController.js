const mongoose = require('mongoose')
const Team = require('../models/Team')
const User = require('../models/User')
const Task = require('../models/Task')

const isAdmin = (user) => user.role === 'Admin'
const userId = (user) => user.id || user._id?.toString()

const getManagedTeam = async (user) => {
  return Team.findOne({ manager: userId(user) })
}

const listTeams = async (req, res) => {
  try {
    let filter = {}
    if (req.user.role === 'Manager') {
      filter = { manager: userId(req.user) }
    } else if (req.user.role === 'Member') {
      filter = { members: userId(req.user) }
    }

    const teams = await Team.find(filter)
      .populate('manager', 'name email role')
      .populate('members', 'name email role')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })

    return res.status(200).json({ success: true, count: teams.length, teams })
  } catch (error) {
    console.error('List teams error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to fetch teams' })
  }
}

const createTeam = async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : ''
    const { managerId } = req.body

    if (!name) {
      return res.status(400).json({ success: false, message: 'Team name is required' })
    }

    if (await Team.exists({ name: { $regex: new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') } })) {
      return res.status(409).json({ success: false, message: 'A team with this name already exists' })
    }

    let manager = null
    if (managerId) {
      if (!mongoose.isValidObjectId(managerId)) {
        return res.status(400).json({ success: false, message: 'Invalid manager ID' })
      }
      manager = await User.findById(managerId)
      if (!manager) {
        return res.status(404).json({ success: false, message: 'Manager account not found' })
      }
      if (manager.role === 'Admin' || manager.teamId) {
        return res.status(409).json({ success: false, message: 'This user already has a team or cannot be appointed as a Manager' })
      }
    }

    const team = await Team.create({
      name,
      description,
      manager: manager?._id || null,
      createdBy: userId(req.user),
    })

    if (manager) {
      manager.role = 'Manager'
      manager.teamId = team._id
      await manager.save()
    }

    const populated = await Team.findById(team._id)
      .populate('manager', 'name email role')
      .populate('members', 'name email role')

    return res.status(201).json({ success: true, message: 'Team created successfully', team: populated })
  } catch (error) {
    console.error('Create team error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to create team' })
  }
}

const appointManager = async (req, res) => {
  try {
    const { teamId } = req.params
    const { managerId } = req.body

    if (!mongoose.isValidObjectId(teamId) || !mongoose.isValidObjectId(managerId)) {
      return res.status(400).json({ success: false, message: 'Valid team ID and manager ID are required' })
    }

    const team = await Team.findById(teamId)
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' })

    const nextManager = await User.findById(managerId)
    if (!nextManager) return res.status(404).json({ success: false, message: 'User not found' })
    if (nextManager.role === 'Admin') {
      return res.status(400).json({ success: false, message: 'An Admin cannot be appointed as a team Manager' })
    }
    if (nextManager.teamId && nextManager.teamId.toString() !== team._id.toString()) {
      return res.status(409).json({ success: false, message: 'This user already belongs to another team' })
    }

    if (team.manager && team.manager.toString() !== nextManager._id.toString()) {
      await User.findByIdAndUpdate(team.manager, { $set: { role: 'Member', teamId: null } })
    }

    team.members = team.members.filter((id) => id.toString() !== nextManager._id.toString())
    team.manager = nextManager._id
    await team.save()

    nextManager.role = 'Manager'
    nextManager.teamId = team._id
    await nextManager.save()

    const populated = await Team.findById(team._id)
      .populate('manager', 'name email role')
      .populate('members', 'name email role')

    return res.status(200).json({ success: true, message: 'Team Manager appointed successfully', team: populated })
  } catch (error) {
    console.error('Appoint Manager error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to appoint Manager' })
  }
}

const addMembers = async (req, res) => {
  try {
    const { teamId } = req.params
    const memberIds = Array.isArray(req.body.memberIds) ? req.body.memberIds : []

    if (!mongoose.isValidObjectId(teamId) || memberIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Team ID and at least one member ID are required' })
    }
    if (memberIds.some((id) => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ success: false, message: 'One or more member IDs are invalid' })
    }

    const team = await Team.findById(teamId)
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' })

    if (!isAdmin(req.user)) {
      const managedTeam = await getManagedTeam(req.user)
      if (!managedTeam || managedTeam._id.toString() !== team._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can manage members only in your assigned team' })
      }
    }

    const uniqueIds = [...new Set(memberIds.map(String))]
    const users = await User.find({ _id: { $in: uniqueIds } })
    if (users.length !== uniqueIds.length) {
      return res.status(404).json({ success: false, message: 'One or more users were not found' })
    }

    for (const member of users) {
      if (member.role !== 'Member' || (member.teamId && member.teamId.toString() !== team._id.toString())) {
        return res.status(409).json({ success: false, message: `${member.name} is not an available Member or already belongs to another team` })
      }
    }

    const additions = users.filter((member) => !team.members.some((id) => id.toString() === member._id.toString()))
    team.members.addToSet(...additions.map((member) => member._id))
    await team.save()

    if (additions.length) {
      await User.updateMany({ _id: { $in: additions.map((member) => member._id) } }, { $set: { teamId: team._id } })
    }

    const populated = await Team.findById(team._id)
      .populate('manager', 'name email role')
      .populate('members', 'name email role')

    return res.status(200).json({ success: true, message: 'Team members updated successfully', team: populated })
  } catch (error) {
    console.error('Add team members error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to add team members' })
  }
}

const removeMember = async (req, res) => {
  try {
    const { teamId, memberId } = req.params
    if (!mongoose.isValidObjectId(teamId) || !mongoose.isValidObjectId(memberId)) {
      return res.status(400).json({ success: false, message: 'Invalid team or member ID' })
    }

    const team = await Team.findById(teamId)
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' })

    if (!isAdmin(req.user)) {
      const managedTeam = await getManagedTeam(req.user)
      if (!managedTeam || managedTeam._id.toString() !== team._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can manage members only in your assigned team' })
      }
    }

    const member = await User.findById(memberId)
    if (!member || !team.members.some((id) => id.toString() === memberId)) {
      return res.status(404).json({ success: false, message: 'Team member not found' })
    }

    team.members = team.members.filter((id) => id.toString() !== memberId)
    await team.save()
    await User.findByIdAndUpdate(memberId, { $set: { teamId: null } })

    return res.status(200).json({ success: true, message: 'Member removed from team successfully' })
  } catch (error) {
    console.error('Remove team member error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to remove team member' })
  }
}

const deleteTeam = async (req, res) => {
  try {
    const { teamId } = req.params
    if (!mongoose.isValidObjectId(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID' })
    }

    const team = await Team.findById(teamId)
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' })

    const affectedIds = [...team.members, ...(team.manager ? [team.manager] : [])]
    await User.updateMany({ _id: { $in: affectedIds } }, { $set: { teamId: null, role: 'Member' } })
    await Task.updateMany({ teamId: team._id }, { $set: { teamId: null } })
    await team.deleteOne()

    return res.status(200).json({ success: true, message: 'Team deleted and its users returned to unassigned Member status' })
  } catch (error) {
    console.error('Delete team error:', error.message)
    return res.status(500).json({ success: false, message: 'Unable to delete team' })
  }
}

module.exports = { listTeams, createTeam, appointManager, addMembers, removeMember, deleteTeam }
