
const express = require('express')
const router = express.Router()

const { protect } = require('../middleware/authMiddleware')
const { upload } = require('../middleware/uploadMiddleware')

const {
  chatWithAI,
} = require('../controllers/aiController')

const {
  chatWithDocument,
} = require('../controllers/documentController')

// All AI routes require login
router.use(protect)

// Normal AI Assistant chat
router.post('/chat', chatWithAI)

// Document Intelligence
router.post(
  '/document-chat',
  upload.single('document'),
  chatWithDocument
)

module.exports = router
