import { Routes, Route, Navigate } from 'react-router-dom'

import MarketingLayout from '@/layouts/MarketingLayout'
import AppLayout from '@/layouts/AppLayout'

import Landing   from '@/pages/Landing'
import Login     from '@/pages/Login'
import Register  from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Trade     from '@/pages/Trade'
import Wallet    from '@/pages/Wallet'
import Orders    from '@/pages/Orders'

import { useAuthStore } from '@/store/auth'

export default function App() {
  const { isAuthed } = useAuthStore()

  return (
    <Routes>
      {/* Marketing */}
      <Route element={<MarketingLayout />}>
        <Route path="/" element={isAuthed ? <Navigate to="/dashboard" replace /> : <Landing />} />
      </Route>

      {/* Auth (full-screen, no shell) */}
      <Route path="/login"    element={isAuthed ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={isAuthed ? <Navigate to="/dashboard" replace /> : <Register />} />

      {/* App */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/trade"     element={<Trade />} />
        <Route path="/wallet"    element={<Wallet />} />
        <Route path="/orders"    element={<Orders />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
