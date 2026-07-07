import './App.css'
import { type ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // treat data as fresh for 5 min — no refetch on remount within that window
      retry: 1,
    },
  },
})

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
              <QueryClientProvider client={queryClient}>
                <MovieSearchPage />
              </QueryClientProvider>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
