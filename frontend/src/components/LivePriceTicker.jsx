import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react'

import { useLivePrice } from '@/hooks/useLivePrice'
import { formatUSD, formatTime, cn } from '@/utils/format'

/** Cents → dollars float for chart */
const toDollars = (c) => Number(c) / 100

export default function LivePriceTicker({ compact = false }) {
  const { tick, prevTick, direction } = useLivePrice()
  const historyRef = useRef([])

  // Maintain a rolling history of last 40 ticks for the sparkline
  useEffect(() => {
    if (!tick) return
    historyRef.current = [...historyRef.current, tick.p18].slice(-40)
  }, [tick])

  const Arrow = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : Minus
  const colorCls = direction === 'up' ? 'text-success' : direction === 'down' ? 'text-danger' : 'text-muted'
  const delta = tick && prevTick ? tick.p18 - prevTick.p18 : 0
  const pct = tick && prevTick ? ((tick.p18 - prevTick.p18) / prevTick.p18) * 100 : 0

  // Sparkline path (SVG)
  const points = historyRef.current.length > 1 ? historyRef.current : [tick?.p18 ?? 0]
  const min = Math.min(...points), max = Math.max(...points), range = max - min || 1
  const w = 120, h = 32
  const path = points.map((p, i) => {
    const x = (i / (points.length - 1 || 1)) * w
    const y = h - ((p - min) / range) * h
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  const sparkColor = direction === 'down' ? 'rgb(var(--danger))' : 'rgb(var(--success))'

  if (compact) {
    return (
      <div className="inline-flex items-center gap-3 text-sm">
        <span className="live-dot" />
        <span className="text-muted">Gold 18k</span>
        <span className="font-display text-lg leading-none tabular text-text">
          {tick ? formatUSD(tick.p18) : '...'}
        </span>
        <span className={cn('flex items-center gap-1 text-xs tabular', colorCls)}>
          <Arrow className="w-3.5 h-3.5" />
          {pct.toFixed(2)}%
        </span>
      </div>
    )
  }

  return (
    <div className="card p-6 sm:p-8 overflow-hidden relative">
      {/* spotlight */}
      <div className="absolute inset-0 spotlight pointer-events-none" />

      <div className="relative flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Activity className="w-5 h-5 text-accent" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-success animate-pulse-dot" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Live price</p>
            <p className="text-sm text-text mt-0.5">18k gold · per gram</p>
          </div>
        </div>
        <span className="text-xs text-subtle tabular">
          {tick ? formatTime(tick.ts) : 'connecting...'}
        </span>
      </div>

      <div className="relative flex items-end justify-between flex-wrap gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={tick?.id ?? 'init'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-baseline gap-2"
          >
            <span className="font-display text-5xl sm:text-6xl tabular leading-none text-text">
              {tick ? formatUSD(tick.p18) : '—'}
            </span>
            <span className="text-muted text-sm">USD</span>
          </motion.div>
        </AnimatePresence>

        {/* sparkline */}
        <svg width={w} height={h} className="opacity-90">
          <path d={path} fill="none" stroke={sparkColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {tick && prevTick && (
        <div className={cn('mt-3 flex items-center gap-2 text-sm tabular', colorCls)}>
          <Arrow className="w-4 h-4" />
          <span>{delta >= 0 ? '+' : ''}{formatUSD(delta)}</span>
          <span className="text-subtle">·</span>
          <span>{pct >= 0 ? '+' : ''}{pct.toFixed(3)}%</span>
          <span className="text-muted">since last tick</span>
        </div>
      )}

      <div className="my-6 h-px bg-border" />

      <div className="grid grid-cols-3 gap-6 text-sm">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle mb-1">24k</p>
          <p className="font-display text-lg tabular text-text">{tick ? formatUSD(tick.p24) : '—'}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle mb-1">Fee</p>
          <p className="font-display text-lg tabular text-text">0.50%</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle mb-1">Spread</p>
          <p className="font-display text-lg tabular text-text">0.00</p>
        </div>
      </div>
    </div>
  )
}
