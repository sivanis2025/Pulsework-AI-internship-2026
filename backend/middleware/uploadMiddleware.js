
const multer = require('multer')
const path = require('path')

const storage = multer.memoryStorage()

const allowedExtensions = [
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]

const allowedMimeTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/webp',
]

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase()

  if (
    allowedExtensions.includes(extension) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    cb(null, true)
  } else {
    cb(
      new Error(
        'Only PDF, DOC, DOCX, TXT, JPG, JPEG, PNG, and WEBP files are allowed'
      )
    )
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
})

module.exports = { upload }
