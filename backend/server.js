
const express = require('express')
require('dotenv').config()

const connectDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')

const corsConfig = require('./middleware/corsConfig')
const helmetConfig = require('./middleware/helmetConfig')

const app = express()

// Security middleware
app.use(helmetConfig)

// CORS configuration
app.use(corsConfig)

// Body parser
app.use(express.json())

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

// Backend health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PulseWorks AI Backend is running!',
  })
})

const PORT = process.env.PORT || 5000

// Connect to MongoDB before starting the server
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
