
const { GoogleGenAI } = require('@google/genai')

// Read the API key from environment variables
const apiKey = process.env.GEMINI_API_KEY

// Create Gemini client only when an API key is available
const gemini = apiKey
  ? new GoogleGenAI({ apiKey })
  : null

module.exports = gemini
