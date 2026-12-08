
const express = require('express')
const router = express.Router()

const { protect } = require('../middleware/authMiddleware')
const { authorize } = require('../middleware/roleMiddleware')

const {
  getAllUsers,
  updateUserRole,
} = require('../controllers/userController')

router.use(protect)

// Admin and Manager can view registered users
router.get('/', authorize('Admin', 'Manager'), getAllUsers)

// Only Admin can change user roles
router.put('/:id/role', authorize('Admin'), updateUserRole)

module.exports = router
