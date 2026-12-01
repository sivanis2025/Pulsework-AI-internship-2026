
const Task = require('../models/Task')

// Get tasks belonging to the logged-in user
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      tasks,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tasks',
      error: error.message,
    })
  }
}

// Create a new task
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate,
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required',
      })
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
    })

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
      error: error.message,
    })
  }
}

// Update a task belonging to the logged-in user
const updateTask = async (req, res) => {
  try {
    const {
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate,
    } = req.body

    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id,
    })

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      })
    }

    if (title !== undefined) task.title = title
    if (description !== undefined) task.description = description
    if (projectId !== undefined) task.projectId = projectId
    if (projectName !== undefined) task.projectName = projectName
    if (priority !== undefined) task.priority = priority
    if (status !== undefined) task.status = status
    if (dueDate !== undefined) task.dueDate = dueDate || null

    await task.save()

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: error.message,
    })
  }
}

// Delete a task belonging to the logged-in user
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    })

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: error.message,
    })
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
}
