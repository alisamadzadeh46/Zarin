import { useQuery } from '@tanstack/react-query'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

import { goldAPI } from '@/services/api'
import { formatUSD, formatTime } from '@/utils/format'

export default function PriceChart() {
  const { data, isLoading } = useQuery({
    queryKey: ['gold-history'],
    queryFn: () => goldAPI.history().then(r => r.data?.results ?? r.data ?? []),
    refetchInterval: 5000,
  })

  const points = (data ?? []).slice().reverse().map((p) => ({
    ts: p.created_at,
    price: Number(p.price_per_gram_18k) / 100,
  }))

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Last 200 ticks</p>
          <h3 className="text-text font-display text-2xl mt-1">Price history</h3>
        </div>
        <span className="tag-accent">Live</span>
      </div>

      <div className="h-72 w-full">
        {isLoading || points.length === 0 ? (
          <div className="h-full grid place-items-center text-subtle text-sm">Loading...</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
              <defs>
                <linearGradient id="gold-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="rgb(var(--accent))" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgb(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="ts"
                tick={{ fontSize: 11, fill: 'rgb(var(--subtle))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatTime}
                minTickGap={40}
              />
              <YAxis
                domain={['dataMin', 'dataMax']}
                tick={{ fontSize: 11, fill: 'rgb(var(--subtle))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v.toFixed(0)}`}
                width={48}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgb(var(--elevated))',
                  border: '1px solid rgb(var(--border))',
                  borderRadius: '0.75rem',
                  color: 'rgb(var(--text))',
                  fontSize: '0.875rem',
                }}
                labelFormatter={formatTime}
                formatter={(v) => [formatUSD(v * 100), 'Price']}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="rgb(var(--accent))"
                strokeWidth={2}
                fill="url(#gold-fill)"
                isAnimationActive
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
