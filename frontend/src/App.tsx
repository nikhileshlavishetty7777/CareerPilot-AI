import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useThemeStore } from './store/themeStore'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import MainLayout from './components/layout/MainLayout'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import Assessment from './pages/Assessment'
import Recommendations from './pages/Recommendations'
import ResumeAnalyzer from './pages/ResumeAnalyzer'
import SkillGap from './pages/SkillGap'
import Roadmap from './pages/Roadmap'
import Chat from './pages/Chat'
import Salary from './pages/Salary'
import Interview from './pages/Interview'
import Compare from './pages/Compare'
import Profile from './pages/Profile'
import Admin from './pages/Admin'

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  const { isDark } = useThemeStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:!bg-[#1A1A2E] dark:!text-white dark:!border dark:!border-white/10',
          duration: 3000,
          style: { borderRadius: '12px', fontSize: '14px' },
        }}
      />
      <Routes>
        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* App */}
        <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/assessment" element={<AppLayout><Assessment /></AppLayout>} />
        <Route path="/recommendations" element={<AppLayout><Recommendations /></AppLayout>} />
        <Route path="/resume" element={<AppLayout><ResumeAnalyzer /></AppLayout>} />
        <Route path="/skill-gap" element={<AppLayout><SkillGap /></AppLayout>} />
        <Route path="/roadmap" element={<AppLayout><Roadmap /></AppLayout>} />
        <Route path="/chat" element={<AppLayout><Chat /></AppLayout>} />
        <Route path="/salary" element={<AppLayout><Salary /></AppLayout>} />
        <Route path="/interview" element={<AppLayout><Interview /></AppLayout>} />
        <Route path="/compare" element={<AppLayout><Compare /></AppLayout>} />
        <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />

        {/* Admin */}
        <Route path="/admin" element={<AdminRoute><MainLayout><Admin /></MainLayout></AdminRoute>} />

        {/* Fallback */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
