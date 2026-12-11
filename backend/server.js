
require('dotenv').config()

const http = require('http')
const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')

const connectDB = require('./config/db')
const User = require('./models/User')
const app = require('./app')

// Health check endpoint for GitHub Actions deployment verification.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'PulseWorks AI backend is running',
  })
})

const httpServer = http.createServer(app)

const allowedOrigin =
  process.env.CLIENT_URL || 'http://localhost:5173'

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

app.set('io', io)

// Authenticate sockets using JWT and token-version checks.
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token

    if (!token) {
      return next(new Error('Authentication required'))
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    )

    if (!decoded.id || !Number.isInteger(decoded.tokenVersion)) {
      return next(new Error('Invalid authentication token'))
    }

    const user = await User.findById(decoded.id).select('+tokenVersion')

    if (!user || user.tokenVersion !== decoded.tokenVersion) {
      return next(new Error('Session expired. Please log in again.'))
    }

    socket.userId = user._id.toString()
    next()
  } catch (error) {
    next(new Error('Invalid or expired token'))
  }
})

// Each authenticated socket joins its own private notification room.
io.on('connection', (socket) => {
  socket.join(socket.userId)
  console.log(
    'Authenticated notification socket connected: ' + socket.userId
  )
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    httpServer.listen(PORT, () => {
      console.log('PulseWorks AI server running on port ' + PORT)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
