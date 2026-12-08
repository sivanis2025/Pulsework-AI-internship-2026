
const express = require('express')
const cookieParser = require('cookie-parser')
require('dotenv').config()

const connectDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')
const aiRoutes = require('./routes/aiRoutes')
const userRoutes = require('./routes/userRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const teamRoutes = require('./routes/teamRoutes')

const corsConfig = require('./middleware/corsConfig')
const helmetConfig = require('./middleware/helmetConfig')

const app = express()

app.use(helmetConfig)
app.use(corsConfig)
app.use(express.json())
app.use(cookieParser())

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/users', userRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/teams', teamRoutes)

// Home route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PulseWorks AI Backend is running!',
  })
})

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`PulseWorks AI server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
