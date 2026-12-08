
const express = require('express')
const router = express.Router()

const { protect } = require('../middleware/authMiddleware')

const {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = require('../controllers/notificationController')

// All notification routes require login
router.use(protect)

// Get notifications
router.get('/', getNotifications)

// Mark all notifications as read
router.put('/read-all', markAllNotificationsAsRead)

// Mark one notification as read
router.put('/:id/read', markNotificationAsRead)

// Delete one notification
router.delete('/:id', deleteNotification)

module.exports = router
