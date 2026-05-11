import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowUpRight, ArrowDownRight, ArrowRight,
  Wallet, Coins, TrendingUp, Receipt,
} from 'lucide-react'

import LivePriceTicker from '@/components/LivePriceTicker'
import { authAPI, goldAPI, tradeAPI } from '@/services/api'
import { useAuthStore } from '@/store/auth'
import { formatUSD, formatGold, formatRelative, cn } from '@/utils/format'

export default function Dashboard() {
  const { user } = useAuthStore()

  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => authAPI.wallet().then(r => r.data),
    refetchInterval: 5000,
  })
  const { data: price } = useQuery({
    queryKey: ['gold-latest'],
    queryFn: () => goldAPI.latest().then(r => r.data),
    refetchInterval: 5000,
  })
  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: () => tradeAPI.orders().then(r => r.data?.results ?? r.data ?? []),
  })

  const goldMg = Number(wallet?.gold_milligrams ?? 0)
  const cashCents = Number(wallet?.cash_balance ?? 0)
  const goldValueCents = price ? Math.round((goldMg / 1000) * Number(price.price_per_gram_18k)) : 0
  const totalCents = cashCents + goldValueCents

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Overview</p>
          <h1 className="font-display text-4xl text-text mt-1">
            Good to see you, <span className="italic">{user?.first_name || 'there'}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/trade" className="btn-primary text-sm">
            Buy gold <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/wallet" className="btn-secondary text-sm">Add funds</Link>
        </div>
      </div>

      {/* Portfolio hero */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="card p-6 sm:p-8 relative overflow-hidden"
      >
        <div className="absolute inset-0 spotlight pointer-events-none" />
        <div className="relative grid lg:grid-cols-[1.2fr_1fr] gap-8 items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Total portfolio value</p>
            <p className="mt-2 font-display text-6xl sm:text-7xl tabular text-text leading-none">
              {formatUSD(totalCents)}
            </p>
            <p className="mt-3 text-sm text-muted">
              <span className="tag-accent">{formatGold(goldMg)} held</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Tile label="Cash" value={formatUSD(cashCents)} icon={Wallet} />
            <Tile label="Gold value" value={formatUSD(goldValueCents)} icon={Coins} />
          </div>
        </div>
      </motion.div>

      {/* Two-column: live ticker + recent orders */}
      <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
        <LivePriceTicker />

        <div className="card p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Activity</p>
              <h3 className="font-display text-2xl text-text mt-1">Recent orders</h3>
            </div>
            <Link to="/orders" className="btn-ghost !py-1.5 !px-3 text-xs">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {(!orders || orders.length === 0) ? (
            <div className="py-12 text-center">
              <Receipt className="w-8 h-8 mx-auto text-subtle mb-3" />
              <p className="text-sm text-muted">No orders yet.</p>
              <Link to="/trade" className="btn-secondary mt-4 text-xs inline-flex">
                Place your first order
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn(
                      'w-9 h-9 rounded-full grid place-items-center shrink-0',
                      o.side === 'buy' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                    )}>
                      {o.side === 'buy'
                        ? <ArrowDownRight className="w-4 h-4" />
                        : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-text capitalize truncate">{o.side} · {formatGold(o.milligrams)}</p>
                      <p className="text-xs text-muted">{formatRelative(o.created_at)}</p>
                    </div>
                  </div>
                  <p className="font-display text-base tabular text-text shrink-0">
                    {formatUSD(o.cash_amount)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function Tile({ label, value, icon: Icon }) {
  return (
    <div className="card-elevated p-4 hover:border-accent/40 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] uppercase tracking-[0.16em] text-subtle">{label}</span>
        <Icon className="w-4 h-4 text-accent" />
      </div>
      <p className="font-display text-2xl tabular text-text">{value}</p>
    </div>
  )
}
