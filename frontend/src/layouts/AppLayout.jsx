import { Outlet, Navigate } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import { useAuthStore } from '@/store/auth'

export default function AppLayout() {
  const { isAuthed } = useAuthStore()
  if (!isAuthed) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-bg text-text">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
