
const mongoose = require('mongoose')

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
      default: 'Pending',
    },

    dueDate: {
      type: Date,
      default: null,
    },

    // Connects this task to its owner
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
