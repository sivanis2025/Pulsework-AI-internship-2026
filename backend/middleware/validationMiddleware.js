
const { body, validationResult } = require('express-validator')

// Reusable password validation rules
const createPasswordValidator = (field) => [
  body(field)
    .exists()
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be a string')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters')
    .bail()
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .bail()
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .bail()
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number')
    .bail()
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain at least one special character'),
]

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Password validation failed',
      errors: errors.array().map((error) => error.msg),
    })
  }

  next()
}

// Registration password validation
const validatePassword = [
  ...createPasswordValidator('password'),
  handleValidationErrors,
]

// Password update validation
const validateNewPassword = [
  ...createPasswordValidator('newPassword'),
  handleValidationErrors,
]

module.exports = {
  validatePassword,
  validateNewPassword,
}
