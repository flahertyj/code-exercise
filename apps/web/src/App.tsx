import './App.css'
import { type ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { MovieSearchPage } from './pages/MovieSearchPage.tsx'

function ProtectedRoute({ children }: { children: ReactElement }) {
  const { token } = useAuth()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/browse"
          element={
            <ProtectedRoute>
              <MovieSearchPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
