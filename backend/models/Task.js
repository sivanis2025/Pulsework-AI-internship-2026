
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

    // User who created the task
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Team member assigned to complete the task
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Manager or Admin who assigned the task
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Optional team reference for future team grouping
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Task', taskSchema)
