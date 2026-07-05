import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import History from './pages/History'
import Login from './pages/Login'
import ModelInfo from './pages/ModelInfo'
import Predict from './pages/Predict'
import Register from './pages/Register'
import './App.css'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p>Loading…</p>
  return user ? children : <Navigate to="/login" />
}

function Nav() {
  const { user, logout } = useAuth()
  if (!user) return null
  return (
    <nav className="navbar">
      <span className="brand">Medical Insurance Cost Predictor</span>
      <div className="nav-links">
        <Link to="/">Predict</Link>
        <Link to="/history">History</Link>
        <Link to="/model">Model Info</Link>
        <span className="nav-user">
          {user.username} ({user.role})
        </span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <main className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Predict />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <History />
                </PrivateRoute>
              }
            />
            <Route
              path="/model"
              element={
                <PrivateRoute>
                  <ModelInfo />
                </PrivateRoute>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}
