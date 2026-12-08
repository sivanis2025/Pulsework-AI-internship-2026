
const mongoose = require('mongoose')
const User = require('../models/User')
const Team = require('../models/Team')

// Get all registered users
const getAllUsers = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role === 'Manager') {
      const Team = require('../models/Team')
      const team = await Team.findOne({ manager: req.user.id })
      const visibleIds = team ? team.members : []
      filter = {
        $or: [
          { _id: { $in: visibleIds } },
          { role: 'Member', teamId: null },
        ],
      }
    }

    const users = await User.find(filter)
      .select('name email role teamId createdAt')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    })
  } catch (error) {
    console.error('Get users error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch users',
    })
  }
}

// Update a user's role
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params
    const { role } = req.body

    const allowedRoles = ['Admin', 'Manager', 'Member']

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      })
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Choose Admin, Manager, or Member.',
      })
    }

    // Prevent Admin from changing their own role
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role.',
      })
    }

    if (role === 'Manager') {
      return res.status(400).json({
        success: false,
        message: 'Appoint Managers through Team Management so they are linked to a team.',
      })
    }

    const user = await User.findById(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Prevent removal of the last Admin
    if (user.role === 'Admin' && role !== 'Admin') {
      const adminCount = await User.countDocuments({ role: 'Admin' })

      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'At least one Admin must remain.',
        })
      }
    }

    // Keep team membership consistent when an account changes role.
    if (user.role === 'Manager') {
      await Team.updateOne({ manager: user._id }, { $set: { manager: null } })
    }
    if (user.teamId) {
      await Team.updateMany({ _id: user.teamId }, { $pull: { members: user._id } })
      user.teamId = null
    }

    user.role = role
    await user.save()

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Update user role error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update user role',
    })
  }
}

module.exports = {
  getAllUsers,
  updateUserRole,
}
