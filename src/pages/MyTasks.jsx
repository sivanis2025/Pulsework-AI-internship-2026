
import { useState } from 'react'
import {
  Search,
  ListTodo,
  Clock3,
  CheckCircle2,
  Circle,
  CalendarDays,
  Flag,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function MyTasks() {
  const [tasks, setTasks] = useState(() => {
    return JSON.parse(localStorage.getItem('pulseworksTasks') || '[]')
  })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const updateStatus = (id, status) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, status } : task
    )

    setTasks(updatedTasks)
    localStorage.setItem('pulseworksTasks', JSON.stringify(updatedTasks))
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

  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length
  const todo = tasks.filter((task) => task.status === 'To Do').length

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
          <div>
            <p className="text-sm text-[#E879A8] mb-2">WORKSPACE / MY TASKS</p>
            <h1 className="text-3xl font-bold">My Tasks</h1>
            <p className="text-gray-400 mt-2">
              Organize, prioritize and track your daily work.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: 'To Do', value: todo, icon: Circle },
              { title: 'In Progress', value: inProgress, icon: Clock3 },
              { title: 'Completed', value: completed, icon: CheckCircle2 },
            ].map((item) => (
              <div key={item.title} className="bg-[#171319] border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-center">
                  <p className="text-gray-400 text-sm">{item.title}</p>
                  <item.icon className="text-[#E879A8]" size={20} />
                </div>
                <h2 className="text-3xl font-bold mt-3">{item.value}</h2>
              </div>
            ))}
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-gray-500" size={18} />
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
              <h2 className="text-lg font-semibold">Task List</h2>
              <span className="text-sm text-gray-400">
                {filteredTasks.length} tasks
              </span>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="text-center py-16">
                <ListTodo size={40} className="mx-auto text-gray-600 mb-4" />
                <h3 className="font-semibold text-lg">No tasks found</h3>
                <p className="text-gray-500 text-sm mt-2">
                  Create a task or change your filters.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#E879A8]/40 transition"
                  >
                    <div className="flex gap-3 items-start">
                      <button
                        onClick={() =>
                          updateStatus(
                            task.id,
                            task.status === 'Completed' ? 'To Do' : 'Completed'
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
                        <h3 className={`font-semibold ${task.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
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

                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-xs px-3 py-1 rounded-full ${priorityStyle[task.priority] || 'text-gray-400'}`}>
                        <Flag size={12} className="inline mr-1" />
                        {task.priority || 'No priority'}
                      </span>

                      <span className={`text-xs px-3 py-1 rounded-full ${statusStyle[task.status] || 'bg-white/10 text-gray-300'}`}>
                        {task.status}
                      </span>

                      {task.dueDate && (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <CalendarDays size={14} />
                          {task.dueDate}
                        </span>
                      )}

                      <select
                        value={task.status}
                        onChange={(e) => updateStatus(task.id, e.target.value)}
                        className="bg-[#0B090C] border border-white/10 rounded-lg px-2 py-2 text-xs outline-none"
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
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
