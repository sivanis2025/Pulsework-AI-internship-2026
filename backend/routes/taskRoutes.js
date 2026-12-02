
const express = require('express')
const router = express.Router()

const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController')

const { protect } = require('../middleware/authMiddleware')
const { upload } = require('../middleware/uploadMiddleware')

// All task routes require login
router.use(protect)

// Get logged-in user's tasks
router.get('/', getTasks)

// Create task with optional document upload
router.post('/', upload.single('document'), createTask)

// Update task with optional document replacement
router.put('/:id', upload.single('document'), updateTask)

// Delete task and its Cloudinary attachment
router.delete('/:id', deleteTask)

module.exports = router
