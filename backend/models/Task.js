
const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      default: '',
    },
    cloudinaryUrl: {
      type: String,
      default: '',
    },
    publicId: {
      type: String,
      default: '',
    },
    mimetype: {
      type: String,
      default: '',
    },
    size: {
      type: Number,
      default: 0,
    },
    resourceType: {
      type: String,
      default: 'raw',
    },
  },
  { _id: false }
)

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: '',
    },

    projectId: {
      type: String,
      default: '',
    },

    projectName: {
      type: String,
      default: '',
    },

    priority: {
      type: String,
      default: 'Medium',
    },

    status: {
      type: String,
      default: 'To Do',
    },

    dueDate: {
      type: Date,
      default: null,
    },

    document: {
      type: documentSchema,
      default: null,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Task', taskSchema)
