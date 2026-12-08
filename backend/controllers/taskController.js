
const Task = require('../models/Task')
const User = require('../models/User')
const Notification = require('../models/Notification')
const Team = require('../models/Team')
const cloudinary = require('../config/cloudinary')
const mongoose = require('mongoose')
const { Readable } = require('stream')

// Safely create notifications without affecting task operations
const createNotifications = async (notifications, io) => {
  try {
    const uniqueNotifications = []
    const seen = new Set()

    for (const notification of notifications) {
      if (!notification.recipient) continue
      const key = String(notification.recipient) + '-' + notification.title + '-' + String(notification.task)
      if (!seen.has(key)) {
        seen.add(key)
        uniqueNotifications.push(notification)
      }
    }

    if (uniqueNotifications.length > 0) {
      const savedNotifications = await Notification.insertMany(uniqueNotifications)
      if (io) {
        const populatedNotifications = await Notification.populate(savedNotifications, [
          { path: 'sender', select: 'name email' },
          { path: 'task', select: 'title' },
        ])
        for (const notification of populatedNotifications) {
          io.to(notification.recipient.toString()).emit('notification:new', notification)
        }
      }
    }
  } catch (error) {
    console.error('Notification creation/realtime error:', error.message)
  }
}

// Get a consistent ID from an ObjectId or populated document
const getId = (value) => {
  if (!value) return null
  return value._id ? value._id.toString() : value.toString()
}

// Upload files to Cloudinary
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const isImage = file.mimetype.startsWith('image/')
    const resourceType = isImage ? 'image' : 'raw'

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'PulseWorksAI/tasks',
        resource_type: resourceType,
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error)

        resolve({ ...result, resourceType })
      }
    )

    Readable.from(file.buffer).pipe(uploadStream)
  })
}

// Delete Cloudinary files
const deleteFromCloudinary = async (publicId, resourceType = 'raw') => {
  if (!publicId) return

  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  })
}

// Task visibility based on role
const getTaskAccessFilter = async (user) => {
  if (user.role === 'Admin') return {}

  if (user.role === 'Manager') {
    const team = await Team.findOne({ manager: user.id }).select('_id')
    return team ? { teamId: team._id } : { _id: null }
  }

  // Members can see tasks assigned to them and their own unassigned tasks.
  return {
    $or: [
      { assignedTo: user.id },
      { owner: user.id, assignedTo: null },
      { owner: user.id, assignedTo: { $exists: false } },
    ],
  }
}

// Get tasks based on role
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find(
      await getTaskAccessFilter(req.user)
    )
      .populate('owner', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email role')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    })
  } catch (error) {
    console.error('Get tasks error:', error.message)
    return res.status(500).json({ message: error.message })
  }
}

// Create task and optionally assign it
const createTask = async (req, res) => {
  let uploadedFile = null

  try {
    const {
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate,
      assignedTo,
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required',
      })
    }

    let assignedUser = null

    if (assignedTo) {
      if (!['Admin', 'Manager'].includes(req.user.role)) {
        return res.status(403).json({
          message: 'Members cannot assign tasks to others',
        })
      }

      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({
          message: 'Invalid assignee ID',
        })
      }

      assignedUser = await User.findById(assignedTo)

      if (!assignedUser) {
        return res.status(404).json({
          message: 'Assignee not found',
        })
      }

      if (
        req.user.role === 'Manager' &&
        assignedUser.role !== 'Member'
      ) {
        return res.status(403).json({
          message: 'Managers can assign tasks only to Members',
        })
      }
    }

    let taskTeamId = null

    if (req.user.role === 'Manager') {
      const managerTeam = await Team.findOne({ manager: req.user.id })
      if (!managerTeam) {
        return res.status(403).json({ message: 'You are not assigned to a team.' })
      }
      if (assignedUser && assignedUser.teamId?.toString() !== managerTeam._id.toString()) {
        return res.status(403).json({ message: 'Managers can assign tasks only to Members of their own team.' })
      }
      taskTeamId = managerTeam._id
    } else if (req.user.role === 'Member') {
      const memberAccount = await User.findById(req.user.id).select('teamId')
      taskTeamId = memberAccount?.teamId || null
    } else if (assignedUser) {
      taskTeamId = assignedUser.teamId || null
    }

    let document = null

    if (req.file) {
      uploadedFile = await uploadToCloudinary(req.file)

      document = {
        originalName: req.file.originalname,
        cloudinaryUrl: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        mimetype: req.file.mimetype,
        size: req.file.size,
        resourceType: uploadedFile.resourceType,
      }
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate: dueDate || null,
      owner: req.user.id,
      assignedTo: assignedUser?._id || null,
      assignedBy: assignedUser ? req.user.id : null,
      teamId: taskTeamId,
      document,
    })

    if (assignedUser) {
      const notifications = [
        {
          recipient: assignedUser._id,
          sender: req.user.id,
          task: task._id,
          title: 'New task assigned',
          message: `You have been assigned a new task: ${task.title}`,
          type: 'task',
        },
      ]

      if (assignedUser._id.toString() !== req.user.id) {
        notifications.push({
          recipient: req.user.id,
          sender: req.user.id,
          task: task._id,
          title: 'Task assignment successful',
          message: `You assigned "${task.title}" successfully.`,
          type: 'task',
        })
      }

      await createNotifications(notifications, req.app.get('io'))
    }

    const populatedTask = await Task.findById(task._id)
      .populate('owner', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email role')

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: populatedTask,
    })
  } catch (error) {
    if (uploadedFile) {
      try {
        await deleteFromCloudinary(
          uploadedFile.public_id,
          uploadedFile.resourceType
        )
      } catch (cleanupError) {
        console.error('Cloudinary cleanup error:', cleanupError.message)
      }
    }

    return res.status(500).json({ message: error.message })
  }
}

// Update task
const updateTask = async (req, res) => {
  let uploadedFile = null

  try {
    const task = await Task.findOne({
      _id: req.params.id,
      ...await getTaskAccessFilter(req.user),
    })

    if (!task) {
      return res.status(404).json({
        message: 'Task not found or access denied',
      })
    }

    // Members may update progress only. Enforce this at the API layer,
    // so sending extra fields or a document upload cannot change task details.
    if (req.user.role === 'Member') {
      const submittedFields = Object.keys(req.body || {})
      const hasDisallowedFields = submittedFields.some(
        (field) => field !== 'status'
      )

      if (req.file || hasDisallowedFields) {
        return res.status(403).json({
          message: 'Members can only update task status/progress',
        })
      }

      if (
        typeof req.body.status !== 'string' ||
        !req.body.status.trim()
      ) {
        return res.status(400).json({
          message: 'A valid task status is required',
        })
      }
    }

    const oldStatus = task.status
    const oldAssigneeId = getId(task.assignedTo)

    const {
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate,
      assignedTo,
    } = req.body

    task.title = title ?? task.title
    task.description = description ?? task.description
    task.projectId = projectId ?? task.projectId
    task.projectName = projectName ?? task.projectName
    task.priority = priority ?? task.priority
    task.status = status ?? task.status

    if (dueDate !== undefined) {
      task.dueDate = dueDate || null
    }

    // Only Admin and Manager can change assignments
    if (assignedTo !== undefined) {
      if (!['Admin', 'Manager'].includes(req.user.role)) {
        return res.status(403).json({
          message: 'You cannot change task assignments',
        })
      }

      if (!assignedTo) {
        task.assignedTo = null
        task.assignedBy = null
      } else {
        if (!mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({
            message: 'Invalid assignee ID',
          })
        }

        const assignedUser = await User.findById(assignedTo)

        if (!assignedUser) {
          return res.status(404).json({
            message: 'Assignee not found',
          })
        }

        if (req.user.role === 'Manager') {
          const managerTeam = await Team.findOne({ manager: req.user.id })
          if (
            !managerTeam ||
            assignedUser.role !== 'Member' ||
            assignedUser.teamId?.toString() !== managerTeam._id.toString() ||
            task.teamId?.toString() !== managerTeam._id.toString()
          ) {
            return res.status(403).json({
              message: 'Managers can assign tasks only to Members of their own team.',
            })
          }
        }

        if (req.user.role === 'Admin') {
          task.teamId = assignedUser.teamId || null
        }

        task.assignedTo = assignedUser._id
        task.assignedBy = req.user.id
      }
    }

    const oldDocument = req.file ? task.document : null

    if (req.file) {
      uploadedFile = await uploadToCloudinary(req.file)

      task.document = {
        originalName: req.file.originalname,
        cloudinaryUrl: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        mimetype: req.file.mimetype,
        size: req.file.size,
        resourceType: uploadedFile.resourceType,
      }
    }

    await task.save()

    if (oldDocument?.publicId) {
      try {
        await deleteFromCloudinary(
          oldDocument.publicId,
          oldDocument.resourceType || 'raw'
        )
      } catch (error) {
        console.error('Old Cloudinary deletion error:', error.message)
      }
    }

    const newAssigneeId = getId(task.assignedTo)
    const notifications = []

    // Notify users when the assignment changes
    if (oldAssigneeId !== newAssigneeId) {
      if (oldAssigneeId) {
        notifications.push({
          recipient: oldAssigneeId,
          sender: req.user.id,
          task: task._id,
          title: 'Task assignment changed',
          message: `You are no longer assigned to "${task.title}".`,
          type: 'task',
        })
      }

      if (newAssigneeId) {
        notifications.push({
          recipient: newAssigneeId,
          sender: req.user.id,
          task: task._id,
          title: 'New task assigned',
          message: `You have been assigned a task: ${task.title}`,
          type: 'task',
        })

        if (newAssigneeId !== req.user.id) {
          notifications.push({
            recipient: req.user.id,
            sender: req.user.id,
            task: task._id,
            title: 'Task assignment successful',
            message: `You assigned "${task.title}" successfully.`,
            type: 'task',
          })
        }
      }
    }

    // Notify relevant participants when status changes
    if (oldStatus !== task.status) {
      const recipientIds = [
        getId(task.owner),
        getId(task.assignedBy),
        newAssigneeId,
      ].filter((id) => id && id !== req.user.id)

      for (const recipient of new Set(recipientIds)) {
        notifications.push({
          recipient,
          sender: req.user.id,
          task: task._id,
          title: 'Task status updated',
          message: `"${task.title}" status changed from ${oldStatus} to ${task.status}.`,
          type: 'task',
        })
      }
    }

    await createNotifications(notifications, req.app.get('io'))

    const updatedTask = await Task.findById(task._id)
      .populate('owner', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email role')

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    })
  } catch (error) {
    if (uploadedFile) {
      try {
        await deleteFromCloudinary(
          uploadedFile.public_id,
          uploadedFile.resourceType
        )
      } catch (cleanupError) {
        console.error('Cloudinary cleanup error:', cleanupError.message)
      }
    }

    return res.status(500).json({ message: error.message })
  }
}

// Delete task
const deleteTask = async (req, res) => {
  try {
    const filter = {
      _id: req.params.id,
      ...await getTaskAccessFilter(req.user),
    }

    // Members can delete only their own unassigned tasks
    if (req.user.role === 'Member') {
      filter.owner = req.user.id
      filter.assignedTo = null
    }

    const task = await Task.findOneAndDelete(filter)

    if (!task) {
      return res.status(404).json({
        message: 'Task not found or access denied',
      })
    }

    if (task.document?.publicId) {
      try {
        await deleteFromCloudinary(
          task.document.publicId,
          task.document.resourceType || 'raw'
        )
      } catch (error) {
        console.error('Cloudinary deletion error:', error.message)
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
}
