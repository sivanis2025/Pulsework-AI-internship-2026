const express = require('express')
const cookieParser = require('cookie-parser')
const http = require('http')
const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const connectDB = require('./config/db')
const User = require('./models/User')

const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')
const aiRoutes = require('./routes/aiRoutes')
const userRoutes = require('./routes/userRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const teamRoutes = require('./routes/teamRoutes')

const corsConfig = require('./middleware/corsConfig')
const helmetConfig = require('./middleware/helmetConfig')

const app = express()
const httpServer = http.createServer(app)
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'

const io = new Server(httpServer, {
  cors: { origin: allowedOrigin, methods: ['GET', 'POST'], credentials: true },
})

app.set('io', io)

// Authenticate sockets using the same JWT and token-version checks as REST.
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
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

// Each authenticated socket joins only its own private notification room.
io.on('connection', (socket) => {
  socket.join(socket.userId)
  console.log('Authenticated notification socket connected: ' + socket.userId)
})

app.use(helmetConfig)
app.use(corsConfig)
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/users', userRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/teams', teamRoutes)

app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'PulseWorks AI Backend is running!' })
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