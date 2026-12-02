
import { useState } from 'react'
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
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function Notifications() {
  const currentUser = JSON.parse(
    localStorage.getItem('pulseworksUser') || '{}'
  )

  const userStorageId =
    currentUser._id || currentUser.id || currentUser.email || 'guest'

  const notificationsStorageKey =
    `pulseworksNotifications_${userStorageId}`

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(notificationsStorageKey)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  const saveNotifications = (updated) => {
    setNotifications(updated)

    localStorage.setItem(
      notificationsStorageKey,
      JSON.stringify(updated)
    )
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length

  const markAsRead = (id) => {
    saveNotifications(
      notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    )
  }

  const markAllAsRead = () => {
    saveNotifications(
      notifications.map((item) => ({
        ...item,
        read: true,
      }))
    )
  }

  const deleteNotification = (id) => {
    saveNotifications(
      notifications.filter((item) => item.id !== id)
    )
  }

  const filteredNotifications = notifications.filter((item) => {
    const matchesFilter =
      filter === 'All' ||
      (filter === 'Unread' && !item.read) ||
      (filter === 'Read' && item.read)

    const matchesSearch =
      `${item.title} ${item.message}`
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

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader />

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

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center justify-center gap-2 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl hover:bg-[#F2A1C0] disabled:opacity-40 transition"
            >
              <CheckCheck size={18} />
              Mark all as read
            </button>
          </div>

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

            {filteredNotifications.length === 0 ? (
              <div className="text-center py-14">
                <Bell
                  className="mx-auto text-gray-600 mb-4"
                  size={40}
                />
                <h3 className="font-semibold">
                  No notifications yet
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
                      key={item.id}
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

                        <p className="text-xs text-gray-600 mt-3">
                          {item.time}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!item.read && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            title="Mark as read"
                            className="p-2 text-gray-500 hover:text-[#E879A8]"
                          >
                            <CheckCheck size={17} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotification(item.id)}
                          title="Delete notification"
                          className="p-2 text-gray-500 hover:text-red-400"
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
