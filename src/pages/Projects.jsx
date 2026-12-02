
import { useState } from 'react'
import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Check,
  Clock3,
  Target,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function readStorageArray(key) {
  try {
    const savedData = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(savedData) ? savedData : []
  } catch {
    return []
  }
}

function Projects() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pulseworksUser') || 'null')
    } catch {
      return null
    }
  })

  // Give every logged-in user separate project and task storage.
  const userStorageId =
    user?._id || user?.id || user?.email || 'guest'

  const projectsStorageKey = `pulseworksProjects_${userStorageId}`
  const tasksStorageKey = `pulseworksTasks_${userStorageId}`

  const [projects, setProjects] = useState(() =>
    readStorageArray(projectsStorageKey)
  )

  const [tasks] = useState(() =>
    readStorageArray(tasksStorageKey)
  )

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const emptyForm = {
    name: '',
    description: '',
    deadline: '',
    status: 'Planning',
  }

  const [formData, setFormData] = useState(emptyForm)

  const saveProjects = (updatedProjects) => {
    setProjects(updatedProjects)

    localStorage.setItem(
      projectsStorageKey,
      JSON.stringify(updatedProjects)
    )
  }

  const openCreateForm = () => {
    setEditingProject(null)
    setFormData(emptyForm)
    setIsFormOpen(true)
  }

  const openEditForm = (project) => {
    setEditingProject(project)

    setFormData({
      name: project.name || '',
      description: project.description || '',
      deadline: project.deadline || '',
      status: project.status || 'Planning',
    })

    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingProject(null)
    setFormData(emptyForm)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      alert('Please enter a project name.')
      return
    }

    let updatedProjects

    if (editingProject) {
      updatedProjects = projects.map((project) =>
        project.id === editingProject.id
          ? { ...project, ...formData }
          : project
      )
    } else {
      const newProject = {
        id: Date.now(),
        ...formData,
        createdAt: new Date().toISOString(),
      }

      updatedProjects = [newProject, ...projects]
    }

    saveProjects(updatedProjects)
    closeForm()
  }

  const handleDeleteProject = (projectId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    )

    if (confirmed) {
      saveProjects(
        projects.filter((project) => project.id !== projectId)
      )
    }
  }

  const getProjectTasks = (projectId) => {
    return tasks.filter(
      (task) =>
        task.projectId !== '' &&
        task.projectId !== null &&
        task.projectId !== undefined &&
        String(task.projectId) === String(projectId)
    )
  }

  const getProjectProgress = (projectId) => {
    const projectTasks = getProjectTasks(projectId)

    if (projectTasks.length === 0) return 0

    const completed = projectTasks.filter(
      (task) => task.status === 'Completed'
    ).length

    return Math.round((completed / projectTasks.length) * 100)
  }

  const getStatusStyle = (status) => {
    if (status === 'Active') {
      return 'bg-green-500/10 text-green-400'
    }

    if (status === 'Completed') {
      return 'bg-blue-500/10 text-blue-400'
    }

    return 'bg-yellow-500/10 text-yellow-400'
  }

  const formatDate = (date) => {
    if (!date) return 'No deadline'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const filteredProjects = projects.filter((project) => {
    const name = project.name || ''
    const description = project.description || ''

    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || project.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const activeProjects = projects.filter(
    (project) => project.status === 'Active'
  ).length

  const completedProjects = projects.filter(
    (project) => project.status === 'Completed'
  ).length

  const planningProjects = projects.filter(
    (project) => project.status === 'Planning'
  ).length

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <DashboardHeader
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="px-5 py-8 lg:px-8">
          {/* Page Heading */}
          <section className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="mb-2 text-sm text-[#E879A8]">
                WORKSPACE / PROJECTS
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Projects
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Plan, organize and track all your workspace projects.
              </p>
            </div>

            <button
              onClick={openCreateForm}
              className="flex items-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#F2A1C0]"
            >
              <Plus size={18} />
              Create Project
            </button>
          </section>

          {/* Project Statistics */}
          <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#171319] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">Total Projects</p>
                <FolderKanban className="text-[#E879A8]" size={20} />
              </div>
              <h2 className="mt-4 text-3xl font-bold">{projects.length}</h2>
              <p className="mt-1 text-xs text-gray-500">
                Projects in workspace
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#171319] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">Active</p>
                <Target className="text-green-400" size={20} />
              </div>
              <h2 className="mt-4 text-3xl font-bold">{activeProjects}</h2>
              <p className="mt-1 text-xs text-gray-500">
                Currently ongoing
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#171319] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">Planning</p>
                <Clock3 className="text-yellow-400" size={20} />
              </div>
              <h2 className="mt-4 text-3xl font-bold">{planningProjects}</h2>
              <p className="mt-1 text-xs text-gray-500">
                Waiting to begin
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#171319] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">Completed</p>
                <Check className="text-blue-400" size={20} />
              </div>
              <h2 className="mt-4 text-3xl font-bold">{completedProjects}</h2>
              <p className="mt-1 text-xs text-gray-500">
                Successfully finished
              </p>
            </div>
          </section>

          {/* Search and Filters */}
          <section className="mb-6 rounded-xl border border-white/10 bg-[#171319] p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#E879A8]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
              >
                <option value="All">All Project Statuses</option>
                <option value="Planning">Planning</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </section>

          {/* Projects List */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">All Projects</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredProjects.length} projects displayed
                </p>
              </div>
            </div>

            {projects.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#171319] px-6 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E879A8]/10 text-[#E879A8]">
                  <FolderKanban size={30} />
                </div>

                <h3 className="text-xl font-semibold">
                  No projects yet
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
                  Create your first project to organize tasks, set deadlines and track progress.
                </p>

                <button
                  onClick={openCreateForm}
                  className="mt-6 flex items-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black hover:bg-[#F2A1C0]"
                >
                  <Plus size={18} />
                  Create Your First Project
                </button>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-[#171319] px-6 py-16 text-center">
                <Search size={30} className="mx-auto mb-4 text-gray-500" />
                <h3 className="font-semibold">No matching projects</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try a different search or status filter.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('All')
                  }}
                  className="mt-4 text-sm text-[#E879A8] hover:text-[#F2A1C0]"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredProjects.map((project) => {
                  const projectTasks = getProjectTasks(project.id)
                  const progress = getProjectProgress(project.id)

                  return (
                    <article
                      key={project.id}
                      className="rounded-xl border border-white/10 bg-[#171319] p-5 transition hover:border-[#E879A8]/40"
                    >
                      <div className="mb-5 flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E879A8]/10 text-[#E879A8]">
                          <FolderKanban size={22} />
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditForm(project)}
                            className="rounded-md p-2 text-gray-400 transition hover:bg-white/10 hover:text-[#E879A8]"
                            aria-label="Edit project"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className="rounded-md p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
                            aria-label="Delete project"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(project.status)}`}
                        >
                          {project.status}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold">
                        {project.name}
                      </h3>

                      <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                        {project.description || 'No project description added.'}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-gray-500">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(project.deadline)}
                        </span>

                        <span>{projectTasks.length} Tasks</span>
                      </div>

                      <div className="mt-5">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="text-gray-400">
                            Project Progress
                          </span>
                          <span className="font-semibold text-[#E879A8]">
                            {progress}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#E879A8] transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {projectTasks.length === 0 && (
                          <p className="mt-2 text-xs text-gray-600">
                            Link tasks to this project to track progress.
                          </p>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Create / Edit Project Dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#171319] p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingProject ? 'Edit Project' : 'Create New Project'}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Add the details of your workspace project.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Project Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Website Redesign"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="What is this project about?"
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Deadline
                </label>

                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Project Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
                >
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#F2A1C0]"
                >
                  <Check size={17} />
                  {editingProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Projects
