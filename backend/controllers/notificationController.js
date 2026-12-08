
const Notification = require('../models/Notification')

// Get notifications
const getNotifications = async (req, res) => {
  try {
    const filter =
      req.user.role === 'Admin'
        ? {}
        : { recipient: req.user.id }

    const notifications = await Notification.find(filter)
      .populate('sender', 'name email')
      .populate('task', 'title status')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message,
    })
  }
}

// Mark one notification as read
const markNotificationAsRead = async (req, res) => {
  try {
    const filter = { _id: req.params.id }

    // Admin can view workspace notifications,
    // but can only update their own notifications.
    filter.recipient = req.user.id

    const notification = await Notification.findOneAndUpdate(
      filter,
      { read: true },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notification',
      error: error.message,
    })
  }
}

// Mark all own notifications as read
const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, read: false },
      { read: true }
    )

    res.status(200).json({
      success: true,
      message: 'All your notifications marked as read',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notifications',
      error: error.message,
    })
  }
}

// Delete one own notification
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user.id,
    })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message,
    })
  }
}

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
}
