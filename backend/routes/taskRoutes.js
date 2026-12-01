
const express = require('express')
const router = express.Router()

const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController')

const { protect } = require('../middleware/authMiddleware')

// All routes require login
router.use(protect)

// GET: Fetch logged-in user's tasks
router.get('/', getTasks)

// POST: Create a task
router.post('/', createTask)

// PUT: Update a task
router.put('/:id', updateTask)

// DELETE: Delete a task
router.delete('/:id', deleteTask)

module.exports = router
