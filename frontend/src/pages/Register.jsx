import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

import AuthShell from '@/components/AuthShell'
import { authAPI } from '@/services/api'
import { useAuthStore } from '@/store/auth'

export default function Register() {
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()
  const [form, setForm] = useState({
    email: '', password: '', password_confirm: '',
    first_name: '', last_name: '',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    if (form.password !== form.password_confirm) {
      setErrors({ password_confirm: 'Passwords do not match.' })
      return
    }
    if (form.password.length < 8) {
      setErrors({ password: 'Password must be at least 8 characters.' })
      return
    }
    setLoading(true)
    try {
      await authAPI.register(form)
      // Auto-login after register
      const { data } = await authAPI.login(form.email, form.password)
      setTokens(data.access, data.refresh)
      try { const me = await authAPI.me(); setUser(me.data) } catch (_) {}
      toast.success('Account created — welcome to Zarrin.')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const data = err.response?.data ?? {}
      if (typeof data === 'object') setErrors(data)
      const flat = Object.values(data).flat().join(' ')
      toast.error(flat || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Two minutes to start trading gold."
      footer={
        <>Already have an account?{' '}
          <Link to="/login" className="text-accent font-medium hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field icon={User} label="First name" value={form.first_name}
                 onChange={update('first_name')} placeholder="Ada" autoComplete="given-name" />
          <Field icon={User} label="Last name" value={form.last_name}
                 onChange={update('last_name')} placeholder="Lovelace" autoComplete="family-name" />
        </div>
        <Field icon={Mail} label="Email" type="email" autoComplete="email"
               value={form.email} onChange={update('email')} placeholder="you@example.com"
               error={errors.email} />
        <Field icon={Lock} label="Password" type="password" autoComplete="new-password"
               value={form.password} onChange={update('password')} placeholder="At least 8 characters"
               error={errors.password} />
        <Field icon={Lock} label="Confirm password" type="password" autoComplete="new-password"
               value={form.password_confirm} onChange={update('password_confirm')}
               placeholder="••••••••" error={errors.password_confirm} />

        <p className="text-xs text-muted leading-relaxed mt-3">
          By creating an account you agree to our{' '}
          <a href="#" className="text-text underline">Terms</a> and{' '}
          <a href="#" className="text-text underline">Privacy Policy</a>.
        </p>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3 mt-2">
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</>
            : <>Create account <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>
    </AuthShell>
  )
}

function Field({ icon: Icon, label, value, onChange, error, ...rest }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.16em] text-subtle">{label}</span>
      <div className="relative mt-2">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle pointer-events-none" />
        <input
          {...rest}
          value={value}
          onChange={onChange}
          className={`input pl-10 ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`}
        />
      </div>
      {error && <span className="block mt-1.5 text-xs text-danger">{Array.isArray(error) ? error.join(' ') : error}</span>}
    </label>
  )
}
