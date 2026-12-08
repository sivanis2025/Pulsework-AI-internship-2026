
const { GoogleGenAI } = require('@google/genai')

// Check whether the API key exists
if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is missing from the .env file')
}

// Create Gemini client
const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

module.exports = gemini
