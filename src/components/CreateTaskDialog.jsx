
import { useEffect, useState } from 'react'
import {
  X,
  Check,
  FolderKanban,
  CalendarDays,
  Flag,
  AlignLeft,
} from 'lucide-react'

function CreateTaskDialog({ open, onClose, onCreate, editingTask }) {
  const emptyForm = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    status: 'To Do',
    projectId: '',
  }

  const [formData, setFormData] = useState(emptyForm)
  const [projects, setProjects] = useState([])

  useEffect(() => {
    if (open) {
      const savedProjects = JSON.parse(
        localStorage.getItem('pulseworksProjects') || '[]'
      )

      setProjects(savedProjects)

      if (editingTask) {
        setFormData({
          title: editingTask.title || '',
          description: editingTask.description || '',
          priority: editingTask.priority || 'Medium',
          dueDate: editingTask.dueDate || '',
          status: editingTask.status || 'To Do',
          projectId: editingTask.projectId
            ? String(editingTask.projectId)
            : '',
        })
      } else {
        setFormData(emptyForm)
      }
    }
  }, [open, editingTask])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      alert('Please enter a task title.')
      return
    }

    const selectedProject = projects.find(
      (project) => String(project.id) === formData.projectId
    )

    const task = {
      id: editingTask ? editingTask.id : Date.now(),
      ...formData,
      projectId: selectedProject ? selectedProject.id : '',
      projectName: selectedProject ? selectedProject.name : '',
    }

    onCreate(task)
    onClose()
    setFormData(emptyForm)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">

      <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#171319] p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Organize your work and assign it to a project.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Task Title */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Task Title *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Complete dashboard design"
              required
              className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#E879A8]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
              <AlignLeft size={15} />
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="Describe what needs to be done..."
              className="w-full resize-none rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#E879A8]"
            />
          </div>

          {/* Project Selector */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
              <FolderKanban size={15} />
              Assign to Project
            </label>

            <select
              name="projectId"
              value={formData.projectId}
              onChange={handleChange}
              className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
            >
              <option value="">No Project</option>

              {projects.map((project) => (
                <option key={project.id} value={String(project.id)}>
                  {project.name}
                </option>
              ))}
            </select>

            {projects.length === 0 && (
              <p className="mt-2 text-xs text-gray-500">
                No projects available. Create a project first to assign this task.
              </p>
            )}
          </div>

          {/* Priority and Status */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                <Flag size={15} />
                Priority
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

          </div>

          {/* Due Date */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
              <CalendarDays size={15} />
              Due Date
            </label>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#F2A1C0]"
            >
              <Check size={17} />
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>

          </div>

        </form>
      </div>
    </div>
  )
}

export default CreateTaskDialog
