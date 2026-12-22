import { Routes, Route, Navigate } from 'react-router'
import SignUp from './pages/SignUp'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { ProtectedRoute } from './features/auth/ProtectedRoute'
import TripDetails from './pages/TripDetails'
import Profile from './pages/Profile'
import AppLayout from './components/AppLayout'
import AuthLayout from './components/AuthLayout'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
   <ErrorBoundary>
       <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/viagens/:id" element={<TripDetails />} />
        <Route path="/perfil" element={<Profile />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
   </ErrorBoundary>
  )
}

export default App