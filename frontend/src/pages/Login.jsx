import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

import AuthShell from '@/components/AuthShell'
import { authAPI } from '@/services/api'
import { useAuthStore } from '@/store/auth'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setTokens, setUser } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    try {
      const { data } = await authAPI.login(email, password)
      setTokens(data.access, data.refresh)
      try {
        const me = await authAPI.me()
        setUser(me.data)
      } catch (_) {}
      toast.success('Welcome back!')
      navigate(location.state?.from ?? '/dashboard', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.detail ?? 'Invalid email or password.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your Zarrin account."
      footer={
        <>Don't have an account?{' '}
          <Link to="/register" className="text-accent font-medium hover:underline">Get started</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field icon={Mail} label="Email" type="email" autoComplete="email"
               value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field icon={Lock} label="Password" type="password" autoComplete="current-password"
               value={password} onChange={setPassword} placeholder="••••••••" />

        <div className="flex justify-end">
          <a href="#" className="text-xs text-muted hover:text-text">Forgot password?</a>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3 mt-2">
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
            : <>Sign in <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>
    </AuthShell>
  )
}

function Field({ icon: Icon, label, value, onChange, ...rest }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.16em] text-subtle">{label}</span>
      <div className="relative mt-2">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle pointer-events-none" />
        <input
          {...rest}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input pl-10"
        />
      </div>
    </label>
  )
}
