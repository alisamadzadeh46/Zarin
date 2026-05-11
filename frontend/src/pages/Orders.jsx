import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowDownRight, ArrowUpRight, Receipt, Search, Filter,
} from 'lucide-react'

import { tradeAPI } from '@/services/api'
import { formatUSD, formatGold, formatDate, cn } from '@/utils/format'

const STATUS_META = {
  pending:   'tag',
  settled:   'tag-success',
  cancelled: 'tag',
  failed:    'tag-danger',
}

export default function Orders() {
  const [filter, setFilter] = useState('all')   // all | buy | sell
  const [search, setSearch] = useState('')

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => tradeAPI.orders().then(r => r.data?.results ?? r.data ?? []),
  })

  const filtered = useMemo(() => {
    if (!orders) return []
    return orders
      .filter(o => filter === 'all' || o.side === filter)
      .filter(o => !search || String(o.id).includes(search))
  }, [orders, filter, search])

  const stats = useMemo(() => {
    if (!orders) return { count: 0, buy: 0, sell: 0, totalCents: 0 }
    return orders.reduce((acc, o) => {
      acc.count += 1
      acc[o.side] = (acc[o.side] ?? 0) + 1
      acc.totalCents += Number(o.cash_amount)
      return acc
    }, { count: 0, buy: 0, sell: 0, totalCents: 0 })
  }, [orders])

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Orders</p>
        <h1 className="font-display text-4xl text-text mt-1">Order history</h1>
      </div>

      {/* Summary tiles */}
      <div className="grid sm:grid-cols-3 gap-3">
        <StatTile label="Total orders" value={stats.count.toString()} />
        <StatTile label="Buy" value={stats.buy.toString()} accent="text-success" />
        <StatTile label="Sell" value={stats.sell.toString()} accent="text-danger" />
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID..."
            className="input pl-10"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-elevated rounded-xl">
          {['all', 'buy', 'sell'].map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-3.5 py-1.5 text-sm rounded-lg capitalize transition-colors',
                filter === f ? 'bg-surface text-text shadow-soft' : 'text-muted hover:text-text'
              )}
            >{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-muted">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Receipt className="w-8 h-8 mx-auto text-subtle mb-3" />
            <p className="text-sm text-muted">No orders match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-[0.12em] text-subtle border-b border-border">
                <tr>
                  <th className="text-left  font-medium px-5 py-3">Order</th>
                  <th className="text-left  font-medium px-5 py-3">Side</th>
                  <th className="text-right font-medium px-5 py-3">Amount</th>
                  <th className="text-right font-medium px-5 py-3">Price/g</th>
                  <th className="text-right font-medium px-5 py-3">Total</th>
                  <th className="text-right font-medium px-5 py-3">Fee</th>
                  <th className="text-left  font-medium px-5 py-3">Status</th>
                  <th className="text-right font-medium px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-elevated/50 transition-colors">
                    <td className="px-5 py-3.5 tabular text-text">#{o.id}</td>
                    <td className="px-5 py-3.5">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 text-sm capitalize',
                        o.side === 'buy' ? 'text-success' : 'text-danger'
                      )}>
                        {o.side === 'buy'
                          ? <ArrowDownRight className="w-4 h-4" />
                          : <ArrowUpRight className="w-4 h-4" />}
                        {o.side}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular">{formatGold(o.milligrams)}</td>
                    <td className="px-5 py-3.5 text-right tabular text-muted">{formatUSD(o.price_per_gram)}</td>
                    <td className="px-5 py-3.5 text-right tabular font-medium">{formatUSD(o.cash_amount)}</td>
                    <td className="px-5 py-3.5 text-right tabular text-muted">{formatUSD(o.fee)}</td>
                    <td className="px-5 py-3.5">
                      <span className={STATUS_META[o.status] || 'tag'}>{o.status_display}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-muted">{formatDate(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatTile({ label, value, accent }) {
  return (
    <div className="card p-4">
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">{label}</p>
      <p className={cn('font-display text-3xl tabular mt-2', accent || 'text-text')}>{value}</p>
    </div>
  )
}
