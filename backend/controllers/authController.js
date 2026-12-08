
const User = require('../models/User')
const RefreshToken = require('../models/RefreshToken')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

// Cookie configuration
const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/auth',
}

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields',
      })
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    })

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    })
  }
}


// One-time Admin bootstrap. Requires a private server-side secret.
const setupInitialAdmin = async (req, res) => {
  try {
    const { name, email, password, setupSecret } = req.body

    if (!process.env.ADMIN_SETUP_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Admin setup is not enabled on this server',
      })
    }

    if (!setupSecret || setupSecret !== process.env.ADMIN_SETUP_SECRET) {
      return res.status(403).json({
        success: false,
        message: 'Invalid Admin setup secret',
      })
    }

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      })
    }

    if (await User.exists({ role: 'Admin' })) {
      return res.status(409).json({
        success: false,
        message: 'An Admin account already exists. Admin setup is one-time only.',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered',
      })
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: 'Admin',
    })

    return res.status(201).json({
      success: true,
      message: 'Initial Admin account created. Remove ADMIN_SETUP_SECRET from the server environment now.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Initial Admin setup error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to create initial Admin account',
    })
  }
}

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter email and password',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+tokenVersion')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
      throw new Error('Authentication secrets are not configured')
    }

    // Generate access token (valid for 1 day)
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        tokenVersion: user.tokenVersion,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d',
        algorithm: 'HS256',
      }
    )

    // Generate refresh token (valid for 7 days)
    const tokenId = crypto.randomUUID()

    const refreshToken = jwt.sign(
      {
        id: user._id.toString(),
        tokenVersion: user.tokenVersion,
        jti: tokenId,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: '7d',
        algorithm: 'HS256',
      }
    )

    // Hash refresh token before storing it
    const tokenHash = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex')

    // Store hashed refresh token in MongoDB
    await RefreshToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    })

    // Send refresh token as an HttpOnly cookie
    res.cookie('refreshToken', refreshToken, refreshCookieOptions)

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    })
  }
}

// Get User Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Profile fetched successfully!',
      user,
    })
  } catch (error) {
    console.error('Profile error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch profile',
    })
  }
}

// Update Password (requires current password)
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is required',
      })
    }

    const user = await User.findById(req.user.id)
      .select('+tokenVersion')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      })
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    )

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password',
      })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    user.tokenVersion += 1

    await user.save()

    // Revoke all refresh sessions for this user
    await RefreshToken.updateMany(
      { user: user._id },
      { $set: { revoked: true } }
    )

    // Clear the current refresh cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    })

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please log in again.',
    })
  } catch (error) {
    console.error('Password update error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update password',
    })
  }
}

// Reset Password using registered email
// Demonstration-only: email alone does not verify account ownership
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password are required',
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+tokenVersion')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email',
      })
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    )

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password',
      })
    }

    // Hash the new password
    user.password = await bcrypt.hash(newPassword, 10)

    // Invalidate previously issued access tokens
    user.tokenVersion += 1

    await user.save()

    // Revoke all existing refresh tokens
    await RefreshToken.updateMany(
      { user: user._id },
      { $set: { revoked: true } }
    )

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully! Please log in again.',
    })
  } catch (error) {
    console.error('Password reset error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to reset password',
    })
  }
}

// Refresh Access Token with Refresh Token Rotation
const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token not provided',
      })
    }

    if (!process.env.JWT_REFRESH_SECRET || !process.env.JWT_SECRET) {
      throw new Error('Authentication secrets are not configured')
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      { algorithms: ['HS256'] }
    )

    if (
      !decoded.id ||
      !decoded.jti ||
      !Number.isInteger(decoded.tokenVersion)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      })
    }

    // Hash the received refresh token
    const tokenHash = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex')

    // Find token record, including revoked records
    const storedToken = await RefreshToken.findOne({
      tokenHash,
      user: decoded.id,
    })

    if (!storedToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      })
    }

    // Check for reuse of an already revoked token
    if (storedToken.revoked) {
      await RefreshToken.updateMany(
        { user: decoded.id },
        { $set: { revoked: true } }
      )

      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
      })

      return res.status(401).json({
        success: false,
        message: 'Refresh token reuse detected. Please log in again.',
      })
    }

    // Check database expiration
    if (storedToken.expiresAt <= new Date()) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token expired. Please log in again.',
      })
    }

    // Check user's current token version
    const user = await User.findById(decoded.id)
      .select('+tokenVersion')

    if (!user || user.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      })
    }

    // Atomically revoke the old refresh token
    const revokedToken = await RefreshToken.findOneAndUpdate(
      {
        _id: storedToken._id,
        revoked: false,
      },
      {
        $set: { revoked: true },
      },
      { new: true }
    )

    if (!revokedToken) {
      await RefreshToken.updateMany(
        { user: user._id },
        { $set: { revoked: true } }
      )

      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
      })

      return res.status(401).json({
        success: false,
        message: 'Refresh token reuse detected. Please log in again.',
      })
    }

    // Generate new access token (valid for 1 day)
    const newAccessToken = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        tokenVersion: user.tokenVersion,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d',
        algorithm: 'HS256',
      }
    )

    // Generate a new refresh token (valid for 7 days)
    const newTokenId = crypto.randomUUID()

    const newRefreshToken = jwt.sign(
      {
        id: user._id.toString(),
        tokenVersion: user.tokenVersion,
        jti: newTokenId,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: '7d',
        algorithm: 'HS256',
      }
    )

    // Hash and store new refresh token
    const newTokenHash = crypto
      .createHash('sha256')
      .update(newRefreshToken)
      .digest('hex')

    await RefreshToken.create({
      user: user._id,
      tokenHash: newTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    })

    // Send new refresh token as an HttpOnly cookie
    res.cookie('refreshToken', newRefreshToken, refreshCookieOptions)

    return res.status(200).json({
      success: true,
      message: 'Access token and refresh token rotated successfully!',
      token: newAccessToken,
    })
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      })
    }

    console.error('Refresh token error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to refresh session',
    })
  }
}

// Logout User
const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken

    if (refreshToken) {
      const tokenHash = crypto
        .createHash('sha256')
        .update(refreshToken)
        .digest('hex')

      await RefreshToken.updateOne(
        { tokenHash },
        { $set: { revoked: true } }
      )
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    })

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully!',
    })
  } catch (error) {
    console.error('Logout error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to log out',
    })
  }
}

module.exports = {
  registerUser,
  setupInitialAdmin,
  loginUser,
  getProfile,
  updatePassword,
  resetPassword,
  refreshAccessToken,
  logoutUser,
}
