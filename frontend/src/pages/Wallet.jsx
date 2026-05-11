import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import {
  Wallet as WalletIcon, Coins, ArrowDownRight, ArrowUpRight,
  Plus, Minus, Receipt, Repeat,
} from 'lucide-react'

import { authAPI, tradeAPI, goldAPI } from '@/services/api'
import { formatUSD, formatGold, formatDate, cn } from '@/utils/format'

const KIND_META = {
  deposit:    { Icon: Plus,           cls: 'text-success bg-success/15' },
  withdrawal: { Icon: Minus,          cls: 'text-danger  bg-danger/15'  },
  buy:        { Icon: ArrowDownRight, cls: 'text-success bg-success/15' },
  sell:       { Icon: ArrowUpRight,   cls: 'text-danger  bg-danger/15'  },
  fee:        { Icon: Receipt,        cls: 'text-muted   bg-elevated'   },
  transfer:   { Icon: Repeat,         cls: 'text-accent  bg-accent/10'  },
}

export default function Wallet() {
  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => authAPI.wallet().then(r => r.data),
    refetchInterval: 5000,
  })
  const { data: price } = useQuery({
    queryKey: ['gold-latest'],
    queryFn: () => goldAPI.latest().then(r => r.data),
  })
  const { data: ledger } = useQuery({
    queryKey: ['ledger'],
    queryFn: () => tradeAPI.ledger().then(r => r.data?.results ?? r.data ?? []),
  })

  const goldMg = Number(wallet?.gold_milligrams ?? 0)
  const goldValueCents = price ? Math.round((goldMg / 1000) * Number(price.price_per_gram_18k)) : 0
  const cashCents = Number(wallet?.cash_balance ?? 0)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Wallet</p>
        <h1 className="font-display text-4xl text-text mt-1">Balances & activity</h1>
      </div>

      {/* Balance tiles */}
      <div className="grid md:grid-cols-2 gap-4">
        <BalanceTile
          label="Cash balance"
          value={formatUSD(cashCents)}
          sub="Available for trading"
          icon={WalletIcon}
          accent="text-success"
        />
        <BalanceTile
          label="Gold balance"
          value={formatGold(goldMg)}
          sub={price ? `≈ ${formatUSD(goldValueCents)} at current price` : '—'}
          icon={Coins}
          accent="text-accent"
        />
      </div>

      {/* Quick actions */}
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">Deposit or withdraw funds</p>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-sm"><Plus className="w-4 h-4" /> Deposit</button>
          <button className="btn-secondary text-sm"><Minus className="w-4 h-4" /> Withdraw</button>
        </div>
      </div>

      {/* Ledger */}
      <div className="card p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-2xl text-text">Transaction history</h3>
          <span className="tag">{ledger?.length ?? 0} entries</span>
        </div>

        {(!ledger || ledger.length === 0) ? (
          <div className="py-12 text-center">
            <Receipt className="w-8 h-8 mx-auto text-subtle mb-3" />
            <p className="text-sm text-muted">No transactions yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {ledger.map((e, i) => {
              const meta = KIND_META[e.kind] ?? KIND_META.transfer
              const Icon = meta.Icon
              return (
                <motion.li
                  key={e.id}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn('w-9 h-9 rounded-full grid place-items-center shrink-0', meta.cls)}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-text">{e.kind_display}</p>
                      <p className="text-xs text-muted truncate">{e.description || formatDate(e.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {Number(e.cash_delta) !== 0 && (
                      <p className={cn(
                        'font-display text-base tabular',
                        Number(e.cash_delta) > 0 ? 'text-success' : 'text-text'
                      )}>
                        {Number(e.cash_delta) > 0 ? '+' : ''}{formatUSD(e.cash_delta)}
                      </p>
                    )}
                    {Number(e.gold_milligram_delta) !== 0 && (
                      <p className={cn(
                        'text-xs tabular',
                        Number(e.gold_milligram_delta) > 0 ? 'text-success' : 'text-muted'
                      )}>
                        {Number(e.gold_milligram_delta) > 0 ? '+' : ''}{formatGold(Math.abs(e.gold_milligram_delta))}
                      </p>
                    )}
                  </div>
                </motion.li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function BalanceTile({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="card p-6 relative overflow-hidden">
      <div className="absolute inset-0 spotlight pointer-events-none" />
      <div className="relative flex items-start justify-between mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">{label}</p>
        </div>
        <div className={cn('w-10 h-10 rounded-xl bg-elevated grid place-items-center', accent)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="font-display text-4xl tabular text-text">{value}</p>
      <p className="text-xs text-muted mt-2">{sub}</p>
    </div>
  )
}
