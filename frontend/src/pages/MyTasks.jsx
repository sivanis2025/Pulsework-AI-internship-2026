
import { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL as BASE_API_URL } from '../services/api'
import {
  Search,
  ListTodo,
  Clock3,
  CheckCircle2,
  Circle,
  CalendarDays,
  Flag,
  FileText,
  Download,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const API_URL = `${BASE_API_URL}/tasks`

function MyTasks() {
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState(null)

  const token = localStorage.getItem('pulseworksToken')

  const fetchTasks = async () => {
    if (!token) {
      setTasks([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setTasks(response.data.tasks || [])
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
      alert(
        error.response?.data?.message ||
        'Unable to load your tasks.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const updateStatus = async (id, status) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setTasks((previous) =>
        previous.map((task) =>
          task._id === id ? response.data.task : task
        )
      )
    } catch (error) {
      console.error('Failed to update task:', error)
      alert(
        error.response?.data?.message ||
        'Unable to update task.'
      )
    }
  }

  // Download the attached document securely
  const downloadDocument = async (task) => {
    try {
      setDownloadingId(task._id)

      const response = await axios.get(
        `${API_URL}/${task._id}/document`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: 'blob',
        }
      )

      const blob = new Blob([response.data], {
        type: response.data.type || 'application/octet-stream',
      })

      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = downloadUrl
      link.download =
        task.document?.originalName || 'task-document'

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('Document download failed:', error)
      alert(
        'Unable to download this document. Please try again.'
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.description?.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || task.status === statusFilter

    const matchesPriority =
      priorityFilter === 'All' || task.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const completed = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  const inProgress = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const todo = tasks.filter(
    (task) => task.status === 'To Do'
  ).length

  const statusStyle = {
    'To Do': 'bg-white/10 text-gray-300',
    'In Progress': 'bg-blue-500/10 text-blue-400',
    Completed: 'bg-green-500/10 text-green-400',
  }

  const priorityStyle = {
    High: 'text-rose-400',
    Medium: 'text-yellow-400',
    Low: 'text-green-400',
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader />

        <div className="p-5 md:p-8 space-y-8">

          {/* Page Heading */}
          <div>
            <p className="text-sm text-[#E879A8] mb-2">
              WORKSPACE / MY TASKS
            </p>

            <h1 className="text-3xl font-bold">
              My Tasks
            </h1>

            <p className="text-gray-400 mt-2">
              Organize, prioritize and track your daily work.
            </p>
          </div>

          {/* Task Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: 'To Do', value: todo, icon: Circle },
              { title: 'In Progress', value: inProgress, icon: Clock3 },
              { title: 'Completed', value: completed, icon: CheckCircle2 },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[#171319] border border-white/10 rounded-2xl p-5"
              >
                <div className="flex justify-between items-center">
                  <p className="text-gray-400 text-sm">
                    {item.title}
                  </p>

                  <item.icon className="text-[#E879A8]" size={20} />
                </div>

                <h2 className="text-3xl font-bold mt-3">
                  {item.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">

            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-3 text-gray-500"
                  size={18}
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full bg-[#0B090C] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#E879A8]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 outline-none"
              >
                <option value="All">All Status</option>
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Task List
              </h2>

              <span className="text-sm text-gray-400">
                {filteredTasks.length} tasks
              </span>
            </div>

            {/* Task List */}
            {loading ? (
              <div className="text-center py-16 text-gray-400">
                Loading your tasks...
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="text-center py-16">
                <ListTodo
                  size={40}
                  className="mx-auto text-gray-600 mb-4"
                />

                <h3 className="font-semibold text-lg">
                  No tasks found
                </h3>

                <p className="text-gray-500 text-sm mt-2">
                  Create a task or change your filters.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task._id}
                    className="border border-white/10 rounded-xl p-4 flex flex-col gap-4 hover:border-[#E879A8]/40 transition"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                      {/* Task Details */}
                      <div className="flex gap-3 items-start">
                        <button
                          onClick={() =>
                            updateStatus(
                              task._id,
                              task.status === 'Completed'
                                ? 'To Do'
                                : 'Completed'
                            )
                          }
                          className="mt-1 text-[#E879A8]"
                          title="Toggle completion"
                        >
                          {task.status === 'Completed' ? (
                            <CheckCircle2 size={21} />
                          ) : (
                            <Circle size={21} />
                          )}
                        </button>

                        <div>
                          <h3
                            className={`font-semibold ${
                              task.status === 'Completed'
                                ? 'line-through text-gray-500'
                                : ''
                            }`}
                          >
                            {task.title}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1">
                            {task.description || 'No description provided'}
                          </p>

                          <p className="text-xs text-gray-500 mt-2">
                            {task.projectName || 'No project assigned'}
                          </p>
                        </div>
                      </div>

                      {/* Task Properties */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            priorityStyle[task.priority] || 'text-gray-400'
                          }`}
                        >
                          <Flag size={12} className="inline mr-1" />
                          {task.priority || 'No priority'}
                        </span>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            statusStyle[task.status] ||
                            'bg-white/10 text-gray-300'
                          }`}
                        >
                          {task.status}
                        </span>

                        {task.dueDate && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <CalendarDays size={14} />
                            {new Date(task.dueDate).toLocaleDateString('en-IN')}
                          </span>
                        )}

                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateStatus(task._id, e.target.value)
                          }
                          className="bg-[#0B090C] border border-white/10 rounded-lg px-2 py-2 text-xs outline-none"
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    {/* Attached Document */}
                    {task.document?.filename && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0B090C] p-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <FileText
                            size={20}
                            className="shrink-0 text-[#E879A8]"
                          />

                          <div className="min-w-0">
                            <p className="text-xs text-gray-500">
                              Attached Document
                            </p>

                            <p className="truncate text-sm text-gray-300">
                              {task.document.originalName}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadDocument(task)}
                          disabled={downloadingId === task._id}
                          className="flex items-center justify-center gap-2 rounded-lg bg-[#E879A8] px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#F2A1C0] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Download size={15} />

                          {downloadingId === task._id
                            ? 'Downloading...'
                            : 'Download'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default MyTasks
