
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import MyTasks from './pages/MyTasks'
import Team from './pages/Team'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import AIAssistant from './pages/AIAssistant'
import UserManagement from './pages/UserManagement'

// Protect routes that require login
function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('pulseworksToken')
  const storedUser = localStorage.getItem('pulseworksUser')

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />
  }

  let user

  try {
    user = JSON.parse(storedUser)
  } catch {
    localStorage.removeItem('pulseworksUser')
    return <Navigate to="/login" replace />
  }

  if (!user || !user.role) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user's role is allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Routes accessible to all logged-in users */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/projects"
          element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/tasks"
          element={
            <ProtectedRoute>
              <MyTasks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/ai-assistant"
          element={
            <ProtectedRoute>
              <AIAssistant />
            </ProtectedRoute>
          }
        />

        {/* Admin and Manager only */}
        <Route
          path="/dashboard/team"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
              <Team />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route
            path="/dashboard/users"
            element={
            <ProtectedRoute allowedRoles={['Admin']}>
               <UserManagement />
            </ProtectedRoute>
  }
         />
      </Routes>
    </BrowserRouter>
  )
}

export default App
