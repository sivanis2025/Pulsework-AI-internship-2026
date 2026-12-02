
const cors = require('cors')

const corsConfig = cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',

  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],

  allowedHeaders: ['Content-Type', 'Authorization'],

  credentials: true,
})

module.exports = corsConfig
