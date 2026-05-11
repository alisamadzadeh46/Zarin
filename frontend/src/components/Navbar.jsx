import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  LogOut, Wallet as WalletIcon, LineChart, LayoutDashboard,
  Receipt, Menu, X,
} from 'lucide-react'

import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/utils/format'

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/trade',     label: 'Trade',    icon: LineChart },
  { to: '/wallet',    label: 'Wallet',   icon: WalletIcon },
  { to: '/orders',    label: 'Orders',   icon: Receipt },
]

export default function Navbar() {
  const { isAuthed, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-bg/80 border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center shrink-0">
          <Logo />
        </Link>

        {isAuthed && (
          <nav className="hidden md:flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) => cn(
                  'relative px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors',
                  isActive
                    ? 'text-accent bg-accent/10'
                    : 'text-muted hover:text-text hover:bg-elevated'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthed ? (
            <>
              <span className="hidden sm:block text-xs text-muted px-2">
                {user?.full_name || user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="btn-ghost !px-3 !py-2 text-sm"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
              <Link to="/register" className="btn-primary text-sm">Get started</Link>
            </>
          )}
          {isAuthed && (
            <button
              className="md:hidden btn-ghost !px-2 !py-2"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && isAuthed && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-border overflow-hidden"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => cn(
                    'px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm',
                    isActive ? 'bg-accent/10 text-accent' : 'text-muted'
                  )}
                >
                  <Icon className="w-4 h-4" /> {label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
