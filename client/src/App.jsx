import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/layout/ProtectedRoute'
import PageWrapper from './components/layout/PageWrapper'

// Pages
import Login from './pages/Auth/Login'
import Signup from './pages/Auth/Signup'
import Dashboard from './pages/Dashboard'
import Problems from './pages/Problems'
import QuickRevision from './pages/QuickRevision'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import Algorithms from './pages/Algorithms'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route element={<PageWrapper />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/problems" element={<Problems />} />
                <Route path="/revise" element={<QuickRevision />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/algorithms" element={<Algorithms />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
