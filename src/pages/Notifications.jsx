
import { useEffect, useState } from 'react'
import axios from 'axios'
import { io } from 'socket.io-client'
import {
  Bell,
  CheckCheck,
  Trash2,
  ClipboardList,
  Clock,
  CheckCircle2,
  Info,
  Search,
  BellRing,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const API_URL = 'http://localhost:5000/api'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const getToken = () => localStorage.getItem('pulseworksToken')

  // Fetch notifications from MongoDB
  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      )

      setNotifications(response.data.notifications || [])
    } catch (err) {
      console.error('Fetch notifications error:', err)

      setError(
        err.response?.data?.message ||
        'Failed to load notifications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
    const token = getToken()
    if (!token) return undefined

    const socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    })

    socket.on('notification:new', (notification) => {
      setNotifications((previous) => {
        if (previous.some((item) => item._id === notification._id)) return previous
        return [notification, ...previous]
      })
    })

    socket.on('connect_error', (socketError) => {
      console.error('Realtime notification connection error:', socketError.message)
    })

    return () => socket.disconnect()
  }, [])

  // Mark one notification as read
  const markAsRead = async (id) => {
    try {
      setUpdatingId(id)

      await axios.put(
        `${API_URL}/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      )

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, read: true } : item
        )
      )
    } catch (err) {
      console.error('Mark notification read error:', err)
      setError(
        err.response?.data?.message ||
        'Could not mark notification as read.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // Mark all own notifications as read
  const markAllAsRead = async () => {
    try {
      setUpdatingId('all')

      await axios.put(
        `${API_URL}/notifications/read-all`,
        {},
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      )

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      )
    } catch (err) {
      console.error('Mark all notifications read error:', err)
      setError(
        err.response?.data?.message ||
        'Could not mark notifications as read.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // Delete one notification
  const deleteNotification = async (id) => {
    try {
      setUpdatingId(id)

      await axios.delete(
        `${API_URL}/notifications/${id}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      )

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      )
    } catch (err) {
      console.error('Delete notification error:', err)
      setError(
        err.response?.data?.message ||
        'Could not delete notification.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length

  const filteredNotifications = notifications.filter((item) => {
    const matchesFilter =
      filter === 'All' ||
      (filter === 'Unread' && !item.read) ||
      (filter === 'Read' && item.read)

    const matchesSearch =
      `${item.title} ${item.message} ${item.sender?.name || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const getIcon = (type) => {
    if (type === 'task') return ClipboardList
    if (type === 'security') return CheckCircle2
    if (type === 'deadline') return Clock
    return Info
  }

  const formatTime = (date) => {
    if (!date) return 'Recently'

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="p-5 md:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#E879A8] mb-2">
                WORKSPACE / NOTIFICATIONS
              </p>
              <h1 className="text-3xl font-bold">Notifications</h1>
              <p className="text-gray-400 mt-2">
                Stay updated with your workspace activities.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={fetchNotifications}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-xl hover:bg-white/10 disabled:opacity-40 transition"
              >
                <RefreshCw size={18} />
                Refresh
              </button>

              <button
                onClick={markAllAsRead}
                disabled={unreadCount === 0 || updatingId === 'all'}
                className="flex items-center justify-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0] disabled:opacity-40 transition"
              >
                <CheckCheck size={18} />
                Mark all as read
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4">
              <AlertCircle size={20} />
              <p className="text-sm flex-1">{error}</p>
              <button
                onClick={() => setError('')}
                className="text-sm hover:text-white"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <Bell className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">
                Total Notifications
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {notifications.length}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <BellRing className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">Unread</p>
              <h2 className="text-3xl font-bold mt-1">
                {unreadCount}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <CheckCheck className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">Read</p>
              <h2 className="text-3xl font-bold mt-1">
                {notifications.length - unreadCount}
              </h2>
            </div>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  All Notifications
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  You have {unreadCount} unread notifications.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {['All', 'Unread', 'Read'].map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`px-4 py-2 rounded-lg text-sm transition ${
                      filter === item
                        ? 'bg-[#E879A8] text-black font-semibold'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-3 text-gray-500"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notifications..."
                className="w-full bg-[#0B090C] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#E879A8]"
              />
            </div>

            {loading ? (
              <div className="text-center py-14 text-gray-400">
                <RefreshCw className="mx-auto mb-3 animate-spin" size={30} />
                Loading notifications...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="text-center py-14">
                <Bell
                  className="mx-auto text-gray-600 mb-4"
                  size={40}
                />
                <h3 className="font-semibold">
                  No notifications found
                </h3>
                <p className="text-sm text-gray-500 mt-2">
                  You're all caught up!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((item) => {
                  const Icon = getIcon(item.type)

                  return (
                    <div
                      key={item._id}
                      className={`flex gap-4 items-start border rounded-xl p-4 transition ${
                        item.read
                          ? 'border-white/10 bg-transparent'
                          : 'border-[#E879A8]/30 bg-[#E879A8]/5'
                      }`}
                    >
                      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#E879A8]/10 flex items-center justify-center">
                        <Icon
                          className="text-[#E879A8]"
                          size={21}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">
                            {item.title}
                          </h3>
                          {!item.read && (
                            <span className="w-2 h-2 rounded-full bg-[#E879A8]" />
                          )}
                        </div>

                        <p className="text-sm text-gray-400 mt-1">
                          {item.message}
                        </p>

                        {item.sender?.name && (
                          <p className="text-xs text-gray-500 mt-2">
                            From: {item.sender.name}
                          </p>
                        )}

                        <p className="text-xs text-gray-600 mt-2">
                          {formatTime(item.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!item.read && (
                          <button
                            onClick={() => markAsRead(item._id)}
                            disabled={updatingId === item._id}
                            title="Mark as read"
                            className="p-2 text-gray-500 hover:text-[#E879A8] disabled:opacity-40"
                          >
                            <CheckCheck size={17} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotification(item._id)}
                          disabled={updatingId === item._id}
                          title="Delete notification"
                          className="p-2 text-gray-500 hover:text-red-400 disabled:opacity-40"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Notifications
