import { Routes, Route, Navigate } from 'react-router'
import SignUp from './pages/SignUp'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { ProtectedRoute } from './features/auth/ProtectedRoute'
import TripDetails from './pages/TripDetails'

function App() {
  return (
    <Routes>
      <Route
        path='/dashboard'
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
      <Route path='/viagens/:id' element={
        <ProtectedRoute>
          <TripDetails></TripDetails>
        </ProtectedRoute>
      }></Route>
    </Routes>
  )
}

export default App