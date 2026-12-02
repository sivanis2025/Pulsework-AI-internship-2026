
const Task = require('../models/Task')
const cloudinary = require('../config/cloudinary')
const { Readable } = require('stream')

// Upload images as image assets and documents as raw assets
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
        if (error) {
          return reject(error)
        }

        resolve({
          ...result,
          resourceType,
        })
      }
    )

    Readable.from(file.buffer).pipe(uploadStream)
  })
}

// Delete an existing Cloudinary file
const deleteFromCloudinary = async (publicId, resourceType = 'raw') => {
  if (!publicId) return

  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  })
}

// Get only the logged-in user's tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.user.id }).sort({
      createdAt: -1,
    })

    res.status(200).json({ tasks })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Create task with optional attachment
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
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' })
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
      document,
    })

    res.status(201).json({
      message: 'Task created successfully',
      task,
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

    res.status(500).json({ message: error.message })
  }
}

// Update task and optionally replace attachment
const updateTask = async (req, res) => {
  let uploadedFile = null

  try {
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user.id,
    })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    const {
      title,
      description,
      projectId,
      projectName,
      priority,
      status,
      dueDate,
    } = req.body

    task.title = title ?? task.title
    task.description = description ?? task.description
    task.projectId = projectId ?? task.projectId
    task.projectName = projectName ?? task.projectName
    task.priority = priority ?? task.priority
    task.status = status ?? task.status
    task.dueDate = dueDate || null

    let oldDocument = null

    if (req.file) {
      oldDocument = task.document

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
      } catch (deleteError) {
        console.error('Old Cloudinary file deletion error:', deleteError.message)
      }
    }

    res.status(200).json({
      message: 'Task updated successfully',
      task,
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

    res.status(500).json({ message: error.message })
  }
}

// Delete task and its Cloudinary attachment
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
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

    res.status(200).json({ message: 'Task deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
}
