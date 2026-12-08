
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether the user is logged in
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      })
    }

    // Check whether the user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      })
    }

    // User has permission
    next()
  }
}

module.exports = { authorize }
