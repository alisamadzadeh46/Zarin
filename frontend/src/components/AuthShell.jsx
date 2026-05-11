import { Link } from 'react-router-dom'
import Logo from '@/components/Logo'
import ThemeToggle from '@/components/ThemeToggle'
import LivePriceTicker from '@/components/LivePriceTicker'

export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen bg-bg grid lg:grid-cols-2">
      {/* ── Left: form ─────────────────────────────────────── */}
      <div className="flex flex-col px-6 sm:px-10 py-8">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <ThemeToggle />
        </div>

        <div className="flex-1 grid place-items-center py-10">
          <div className="w-full max-w-md">
            <h1 className="font-display text-4xl sm:text-5xl text-text">{title}</h1>
            {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
            <div className="mt-10">{children}</div>
            {footer && <div className="mt-8 text-sm text-muted">{footer}</div>}
          </div>
        </div>
      </div>

      {/* ── Right: brand panel ─────────────────────────────── */}
      <div className="hidden lg:flex relative bg-elevated/40 border-l border-border p-10 grid-bg overflow-hidden">
        <div className="absolute inset-0 spotlight" />
        <div className="relative w-full max-w-md m-auto">
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent mb-4">Live market</p>
          <h2 className="font-display text-4xl text-text leading-tight mb-2">
            Real prices.<br /><span className="italic">Real gold.</span>
          </h2>
          <p className="text-muted text-sm mb-8">Streaming live from the global market.</p>
          <LivePriceTicker />
        </div>
      </div>
    </div>
  )
}
