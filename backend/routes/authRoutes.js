
const express = require('express')
const router = express.Router()

const {
  registerUser,
  setupInitialAdmin,
  loginUser,
  getProfile,
  updatePassword,
  resetPassword,
  refreshAccessToken,
  logoutUser,
} = require('../controllers/authController')

const { protect } = require('../middleware/authMiddleware')

const {
  validatePassword,
  validateNewPassword,
} = require('../middleware/validationMiddleware')

// Public routes
router.post('/register', validatePassword, registerUser)
router.post('/setup-admin', validatePassword, setupInitialAdmin)
router.post('/login', loginUser)

// Forgot password / Reset password
router.post(
  '/reset-password',
  validateNewPassword,
  resetPassword
)

// Protected routes
router.get('/profile', protect, getProfile)

// Refresh access token
router.post('/refresh', refreshAccessToken)
router.post('/logout', logoutUser)

// Update password (requires login)
router.put(
  '/update-password',
  protect,
  validateNewPassword,
  updatePassword
)

module.exports = router
