import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'
import MaterialPage from './pages/MaterialPage'
import TestPage from './pages/TestPage'
import AttemptsPage from './pages/AttemptsPage'
import AdminPage from './pages/AdminPage'
import TypePage from './pages/TypePage'

function RequireAdmin({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8 text-center text-slate-500">Загрузка…</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/theory" element={<TypePage kind="theory" />} />
            <Route path="/practice" element={<TypePage kind="practice" />} />
            <Route path="/control" element={<TypePage kind="tests" />} />
            <Route path="/sections/:id" element={<SectionPage />} />
            <Route path="/materials/:id" element={<MaterialPage />} />
            <Route path="/tests/:id" element={<TestPage />} />
            <Route path="/attempts" element={<AttemptsPage />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminPage />
                </RequireAdmin>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
