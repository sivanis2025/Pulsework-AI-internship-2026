
import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  X,
  Check,
  FolderKanban,
  CalendarDays,
  Flag,
  AlignLeft,
  Upload,
  FileText,
  Image,
  User,
} from 'lucide-react'

const API_URL = 'http://localhost:5000/api'

function CreateTaskDialog({ open, onClose, onCreate, editingTask }) {
  const emptyForm = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    status: 'To Do',
    projectId: '',
    assignedTo: '',
  }

  const [formData, setFormData] = useState(emptyForm)
  const [projects, setProjects] = useState([])
  const [employees, setEmployees] = useState([])
  const [loadingEmployees, setLoadingEmployees] = useState(false)
  const [documentFile, setDocumentFile] = useState(null)

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('pulseworksUser') || '{}')
    } catch {
      return {}
    }
  })()

  const role = currentUser.role || 'Member'
  const canAssign = role === 'Admin' || role === 'Manager'

  useEffect(() => {
    if (!open) return

    const loadDialogData = async () => {
      try {
        const userStorageId =
          currentUser.id || currentUser._id || currentUser.email

        const savedProjects = JSON.parse(
          localStorage.getItem(`pulseworksProjects_${userStorageId}`) ||
          localStorage.getItem('pulseworksProjects') ||
          '[]'
        )

        setProjects(savedProjects)

        if (canAssign) {
          setLoadingEmployees(true)

          const token = localStorage.getItem('pulseworksToken')

          const response = await axios.get(`${API_URL}/users`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })

          // Only Members are shown as assignable employees.
          setEmployees(
            (response.data.users || []).filter(
              (employee) => employee.role === 'Member'
            )
          )
        }

        if (editingTask) {
          const assignedUser =
            typeof editingTask.assignedTo === 'object'
              ? editingTask.assignedTo?._id
              : editingTask.assignedTo

          setFormData({
            title: editingTask.title || '',
            description: editingTask.description || '',
            priority: editingTask.priority || 'Medium',
            dueDate: editingTask.dueDate
              ? String(editingTask.dueDate).slice(0, 10)
              : '',
            status: editingTask.status || 'To Do',
            projectId: editingTask.projectId
              ? String(editingTask.projectId)
              : '',
            assignedTo: assignedUser || '',
          })
        } else {
          setFormData(emptyForm)
        }

        setDocumentFile(null)
      } catch (error) {
        console.error('Failed to load task dialog data:', error)
        alert(
          error.response?.data?.message ||
          'Unable to load employees. Please try again.'
        )
      } finally {
        setLoadingEmployees(false)
      }
    }

    loadDialogData()
  }, [open, editingTask])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleDocumentChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedExtensions = [
      '.pdf', '.doc', '.docx', '.txt',
      '.jpg', '.jpeg', '.png', '.webp',
    ]

    const extension = file.name
      .slice(file.name.lastIndexOf('.'))
      .toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      alert('Only PDF, DOC, DOCX, TXT, JPG, JPEG, PNG, and WEBP files are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5 MB.')
      e.target.value = ''
      return
    }

    setDocumentFile(file)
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
      ...formData,
      id: editingTask?._id || editingTask?.id || Date.now(),
      projectId: selectedProject ? selectedProject.id : '',
      projectName: selectedProject ? selectedProject.name : '',
      documentFile,
    }

    onCreate(task)
    onClose()
  }

  if (!open) return null

  const isImage = documentFile?.type.startsWith('image/')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#171319] p-6 shadow-2xl">

        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Organize your work and assign it to an employee.
            </p>
          </div>

          <button type="button" onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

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

          {canAssign && (
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                <User size={15} />
                Assign to Employee
              </label>

              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                disabled={loadingEmployees}
                className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
              >
                <option value="">Unassigned</option>

                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.name} ({employee.email})
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-gray-500">
                {loadingEmployees
                  ? 'Loading employees...'
                  : employees.length
                    ? 'Only the selected employee will receive this assigned task.'
                    : 'No Members are currently available.'}
              </p>
            </div>
          )}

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
                No projects available.
              </p>
            )}
          </div>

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

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
              <Upload size={16} />
              Attach File <span className="text-xs text-gray-500">(Optional)</span>
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-white/20 bg-[#0B090C] px-4 py-5 text-center transition hover:border-[#E879A8]">
              <Upload size={22} className="mb-2 text-[#E879A8]" />
              <span className="text-sm text-gray-300">
                Click to upload an image or document
              </span>
              <span className="mt-1 text-xs text-gray-500">
                JPG, JPEG, PNG, WEBP, PDF, DOC, DOCX, TXT · Maximum 5 MB
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.txt"
                onChange={handleDocumentChange}
                className="hidden"
              />
            </label>

            {documentFile && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-[#0B090C] px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {isImage
                    ? <Image size={17} className="shrink-0 text-[#E879A8]" />
                    : <FileText size={17} className="shrink-0 text-[#E879A8]" />}
                  <span className="truncate text-sm text-gray-300">
                    {documentFile.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDocumentFile(null)}
                  className="ml-2 rounded-md p-1 text-gray-400 hover:bg-white/10 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {editingTask?.document?.originalName && !documentFile && (
              <p className="mt-2 text-xs text-gray-400">
                Existing attachment: {editingTask.document.originalName}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loadingEmployees}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black hover:bg-[#F2A1C0] disabled:opacity-50"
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
