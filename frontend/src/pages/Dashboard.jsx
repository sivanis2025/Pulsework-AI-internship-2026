
import { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL as BASE_API_URL } from '../services/api'
import {
  CheckCircle2,
  Clock3,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  ListTodo,
  CircleAlert,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Check,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'
import StatCard from '../components/StatCard'
import CreateTaskDialog from '../components/CreateTaskDialog'

const API_URL = `${BASE_API_URL}/tasks`

const getId = (value) => {
  if (!value) return ''
  return value._id?.toString() || value.toString()
}

function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pulseworksUser') || 'null')
    } catch {
      return null
    }
  })

  const token = localStorage.getItem('pulseworksToken')
  const role = user?.role || 'Member'
  const currentUserId = getId(user?._id || user?.id)

  const isAdmin = role === 'Admin'
  const isManager = role === 'Manager'
  const isMember = role === 'Member'

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')

  const fetchTasks = async () => {
    if (!token) {
      setTasks([])
      setLoading(false)
      return
    }

    try {
      const response = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setTasks(response.data.tasks || [])
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
      alert(error.response?.data?.message || 'Unable to load tasks.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const isTaskOwner = (task) =>
    getId(task.owner) === currentUserId

  const isTaskAssignee = (task) =>
    getId(task.assignedTo) === currentUserId

  // Admin and Manager can manage tasks returned by the backend.
  // Members can edit tasks assigned to them, or their own unassigned tasks.
  const canEditTask = (task) => {
    if (isAdmin || isManager) return true

    if (isTaskAssignee(task)) return true

    return isTaskOwner(task) && !task.assignedTo
  }

  // Members can delete only their own unassigned tasks.
  const canDeleteTask = (task) => {
    if (isAdmin || isManager) return true

    return isTaskOwner(task) && !task.assignedTo
  }

  const canUpdateStatus = (task) => {
    if (isAdmin || isManager) return true

    return isTaskOwner(task) || isTaskAssignee(task)
  }

  const handleCreateTask = async (task) => {
    if (!token) {
      alert('Please log in again to continue.')
      return
    }

    try {
      const formData = new FormData()

      formData.append('title', task.title)
      formData.append('description', task.description || '')
      formData.append('projectId', task.projectId || '')
      formData.append('projectName', task.projectName || '')
      formData.append('priority', task.priority || 'Medium')
      formData.append('status', task.status || 'To Do')
      formData.append('dueDate', task.dueDate || '')

      if (task.assignedTo) {
        formData.append('assignedTo', task.assignedTo)
      }

      if (task.documentFile) {
        formData.append('document', task.documentFile)
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      }

      if (editingTask?._id) {
        const response = await axios.put(
          `${API_URL}/${editingTask._id}`,
          formData,
          config
        )

        setTasks((previousTasks) =>
          previousTasks.map((item) =>
            item._id === editingTask._id ? response.data.task : item
          )
        )

        alert('Task updated successfully!')
      } else {
        const response = await axios.post(API_URL, formData, config)

        setTasks((previousTasks) => [
          response.data.task,
          ...previousTasks,
        ])

        alert(
          task.assignedTo
            ? 'Task created and assigned successfully!'
            : 'Task created successfully!'
        )
      }

      setEditingTask(null)
      setIsDialogOpen(false)
    } catch (error) {
      console.error('Task save error:', error)
      alert(error.response?.data?.message || 'Failed to save task.')
    }
  }

  const handleEditTask = (task) => {
    if (!canEditTask(task)) return

    setEditingTask(task)
    setIsDialogOpen(true)
  }

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    try {
      await axios.delete(`${API_URL}/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== taskId)
      )

      alert('Task deleted successfully!')
    } catch (error) {
      console.error('Delete task error:', error)
      alert(error.response?.data?.message || 'Failed to delete task.')
    }
  }

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await axios.put(
        `${API_URL}/${taskId}`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === taskId ? response.data.task : task
        )
      )
    } catch (error) {
      console.error('Status update error:', error)
      alert(error.response?.data?.message || 'Failed to update task status.')
    }
  }

  const openCreateDialog = () => {
    setEditingTask(null)
    setIsDialogOpen(true)
  }

  const dashboardTitle = isAdmin
    ? 'Workspace Overview'
    : isManager
      ? 'Managed Tasks'
      : 'My Tasks'

  const dashboardDescription = isAdmin
    ? 'Monitor tasks and productivity across the entire workspace.'
    : isManager
      ? 'Track tasks you created and assigned to your team members.'
      : 'Track your own tasks and the tasks assigned to you.'

  const taskSectionTitle = isAdmin
    ? 'All Workspace Tasks'
    : isManager
      ? 'Your Managed Tasks'
      : 'Your Tasks'

  const statsDescription = isAdmin
    ? 'Across the entire workspace'
    : isManager
      ? 'Tasks you created or assigned'
      : 'Tasks you created or were assigned'

  const totalTasks = tasks.length

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  const pendingTasks = tasks.filter(
    (task) => task.status === 'To Do'
  ).length

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const stats = [
    {
      title: 'Total Tasks',
      value: totalTasks,
      change: statsDescription,
      icon: ListTodo,
    },
    {
      title: 'Completed Tasks',
      value: completedTasks,
      change: 'Successfully completed',
      icon: CheckCircle2,
    },
    {
      title: 'To Do',
      value: pendingTasks,
      change: 'Waiting to be started',
      icon: Clock3,
    },
    {
      title: 'In Progress',
      value: inProgressTasks,
      change: 'Currently being worked on',
      icon: CircleAlert,
    },
  ]

  const getPriorityStyle = (priority) => {
    if (priority === 'High') return 'bg-red-500/10 text-red-400'
    if (priority === 'Medium') return 'bg-yellow-500/10 text-yellow-400'
    return 'bg-green-500/10 text-green-400'
  }

  const getStatusStyle = (status) => {
    if (status === 'Completed') return 'bg-green-500/10 text-green-400'
    if (status === 'In Progress') return 'bg-blue-500/10 text-blue-400'
    return 'bg-[#E879A8]/10 text-[#E879A8]'
  }

  const formattedDate = (date) => {
    if (!date) return 'No due date'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const filteredTasks = tasks
    .filter((task) => {
      const title = task.title || ''
      const description = task.description || ''

      const matchesSearch =
        title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        description.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter

      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter

      return matchesSearch && matchesStatus && matchesPriority
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      }

      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      }

      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate) - new Date(b.dueDate)
      }

      if (sortBy === 'priority') {
        const priorityOrder = { High: 3, Medium: 2, Low: 1 }

        return (
          (priorityOrder[b.priority] || 0) -
          (priorityOrder[a.priority] || 0)
        )
      }

      return 0
    })

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setSortBy('newest')
  }

  const hasActiveFilters =
    searchTerm !== '' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All'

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
          <section className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="mb-2 text-sm text-[#E879A8]">
                {dashboardTitle.toUpperCase()}
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Welcome back,{' '}
                <span className="text-[#E879A8]">
                  {user?.name || 'User'}!
                </span>
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                {dashboardDescription}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Your role: <span className="text-[#E879A8]">{role}</span>
              </p>
            </div>

            <button
              onClick={openCreateDialog}
              className="flex items-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#F2A1C0]"
            >
              <Plus size={18} />
              Create Task
            </button>
          </section>

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                change={stat.change}
                icon={stat.icon}
              />
            ))}
          </section>

          <section className="mt-9">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">
                  {taskSectionTitle}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Search, organize and manage your tasks.
                </p>
              </div>

              <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-gray-400">
                {totalTasks} Total Tasks
              </span>
            </div>

            {tasks.length > 0 && (
              <div className="mb-6 rounded-xl border border-white/10 bg-[#171319] p-4">
                <div className="flex flex-col gap-4">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type="text"
                      placeholder="Search tasks by title or description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#E879A8]"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs text-gray-400">
                        <SlidersHorizontal size={14} />
                        Filter by Status
                      </label>

                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-3 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
                      >
                        <option value="All">All Statuses</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs text-gray-400">
                        Filter by Priority
                      </label>

                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-3 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
                      >
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs text-gray-400">
                        <ArrowUpDown size={14} />
                        Sort Tasks
                      </label>

                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-3 py-3 text-sm text-white outline-none focus:border-[#E879A8]"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="dueDate">Due Date</option>
                        <option value="priority">Highest Priority</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <p className="text-xs text-gray-500">
                      Showing{' '}
                      <span className="font-semibold text-white">
                        {filteredTasks.length}
                      </span>{' '}
                      of {totalTasks} tasks
                    </p>

                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="flex items-center gap-2 text-xs text-[#E879A8] transition hover:text-[#F2A1C0]"
                      >
                        <X size={14} />
                        Clear Filters
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-72 items-center justify-center rounded-2xl border border-white/10 bg-[#171319]">
                <p className="text-sm text-gray-400">Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#171319] px-6 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E879A8]/10 text-[#E879A8]">
                  <ListTodo size={30} />
                </div>

                <h3 className="text-xl font-semibold text-white">
                  No tasks available
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
                  Create your first task or wait for a task to be assigned to you.
                </p>

                <button
                  onClick={openCreateDialog}
                  className="mt-6 flex items-center gap-2 rounded-lg bg-[#E879A8] px-5 py-3 text-sm font-semibold text-black hover:bg-[#F2A1C0]"
                >
                  <Plus size={18} />
                  Create Your First Task
                </button>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#171319] px-6 text-center">
                <Search size={32} className="mb-4 text-gray-500" />

                <h3 className="text-lg font-semibold">
                  No matching tasks found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 flex items-center gap-2 text-sm text-[#E879A8] hover:text-[#F2A1C0]"
                >
                  <X size={15} />
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task._id}
                    className="group rounded-xl border border-white/10 bg-[#171319] p-5 transition hover:border-[#E879A8]/40"
                  >
                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(task.status)}`}>
                          {task.status}
                        </span>

                        <span className={`rounded-full px-3 py-1 text-xs ${getPriorityStyle(task.priority)}`}>
                          {task.priority || 'Low'} Priority
                        </span>
                      </div>

                      <div className="flex gap-1">
                        {canEditTask(task) && (
                          <button
                            onClick={() => handleEditTask(task)}
                            className="rounded-md p-2 text-gray-400 hover:bg-white/10 hover:text-[#E879A8]"
                            aria-label="Edit task"
                          >
                            <Pencil size={16} />
                          </button>
                        )}

                        {canDeleteTask(task) && (
                          <button
                            onClick={() => handleDeleteTask(task._id)}
                            className="rounded-md p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-400"
                            aria-label="Delete task"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-white">
                      {task.title || 'Untitled Task'}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-6 text-gray-400">
                      {task.description || 'No description added.'}
                    </p>

                    {task.projectName && (
                      <p className="mt-3 text-xs text-[#E879A8]">
                        Project: {task.projectName}
                      </p>
                    )}

                    {task.assignedTo && (
                      <p className="mt-3 text-xs text-blue-400">
                        Assigned to:{' '}
                        {typeof task.assignedTo === 'object'
                          ? task.assignedTo.name
                          : 'Employee'}
                      </p>
                    )}

                    {task.document?.originalName && (
                      <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B090C] px-3 py-2 text-xs text-gray-300">
                        <ListTodo size={15} className="shrink-0 text-[#E879A8]" />
                        <span className="truncate">
                          {task.document.originalName}
                        </span>
                      </div>
                    )}

                    <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-gray-500">
                      <CalendarDays size={15} />
                      Due: {formattedDate(task.dueDate)}
                    </div>

                    {isMember && isTaskAssignee(task) && !isTaskOwner(task) && (
                      <p className="mt-3 text-xs text-blue-400">
                        Assigned to you
                      </p>
                    )}

                    {isMember && isTaskOwner(task) && !task.assignedTo && (
                      <p className="mt-3 text-xs text-[#E879A8]">
                        Created by you
                      </p>
                    )}

                    {canUpdateStatus(task) && (
                      <div className="mt-4">
                        <label className="mb-2 block text-xs text-gray-500">
                          Update Task Status
                        </label>

                        <select
                          value={task.status || 'To Do'}
                          onChange={(e) =>
                            handleStatusChange(task._id, e.target.value)
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#0B090C] px-3 py-2.5 text-xs text-white outline-none transition focus:border-[#E879A8]"
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    )}

                    {task.status === 'Completed' && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-green-400">
                        <Check size={14} />
                        Task completed successfully
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-8 rounded-xl border border-white/10 bg-[#171319] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Task Completion
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {isAdmin
                    ? 'Overall workspace progress.'
                    : isManager
                      ? 'Progress of tasks you manage.'
                      : 'Your personal task progress.'}
                </p>
              </div>

              <span className="text-xl font-bold text-[#E879A8]">
                {totalTasks
                  ? Math.round((completedTasks / totalTasks) * 100)
                  : 0}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#E879A8] transition-all duration-500"
                style={{
                  width: `${totalTasks
                    ? (completedTasks / totalTasks) * 100
                    : 0}%`,
                }}
              />
            </div>

            <p className="mt-3 text-xs text-gray-500">
              {completedTasks} out of {totalTasks} tasks completed.
            </p>
          </section>
        </main>
      </div>

      <CreateTaskDialog
        open={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false)
          setEditingTask(null)
        }}
        onCreate={handleCreateTask}
        editingTask={editingTask}
      />
    </div>
  )
}

export default Dashboard
