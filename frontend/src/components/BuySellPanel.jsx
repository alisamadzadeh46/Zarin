import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowRight, AlertCircle } from 'lucide-react'

import { tradeAPI, authAPI } from '@/services/api'
import { useLivePrice } from '@/hooks/useLivePrice'
import { formatUSD, formatGold, cn } from '@/utils/format'

export default function BuySellPanel() {
  const [side, setSide] = useState('buy')
  const [grams, setGrams] = useState('')
  const queryClient = useQueryClient()
  const { tick } = useLivePrice()

  const { data: walletRes } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => authAPI.wallet().then(r => r.data),
    refetchInterval: 5000,
  })
  const wallet = walletRes ?? { cash_balance: 0, gold_milligrams: 0 }

  const placeMutation = useMutation({
    mutationFn: ({ side, mg }) => tradeAPI.placeOrder(side, mg).then(r => r.data),
    onSuccess: (order) => {
      toast.success(`${order.side_display} order settled.`)
      setGrams('')
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
    onError: (err) => {
      const msg = err.response?.data?.detail
        || Object.values(err.response?.data ?? {}).flat().join(' ')
        || 'Something went wrong.'
      toast.error(msg)
    },
  })

  const mgValue = grams ? Math.round(Number(grams) * 1000) : 0
  const pricePerGramCents = tick?.p18 ?? 0
  const subtotalCents = (mgValue / 1000) * pricePerGramCents
  const feeCents = Math.round(subtotalCents * 0.005)
  const totalCents = side === 'buy' ? subtotalCents + feeCents : subtotalCents - feeCents

  const insufficient =
    side === 'buy'
      ? wallet.cash_balance < totalCents
      : Number(wallet.gold_milligrams) < mgValue

  const submit = () => {
    if (!mgValue) return
    if (insufficient) {
      toast.error(side === 'buy' ? 'Insufficient cash balance.' : 'Insufficient gold balance.')
      return
    }
    placeMutation.mutate({ side, mg: mgValue })
  }

  return (
    <div className="card p-6 sm:p-7">
      {/* Side toggle */}
      <div className="relative grid grid-cols-2 p-1 bg-elevated rounded-xl mb-6">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          className={cn(
            'absolute inset-y-1 w-1/2 rounded-lg shadow-soft',
            side === 'buy' ? 'left-1 bg-success/15' : 'left-1/2 bg-danger/15'
          )}
        />
        {['buy', 'sell'].map((s) => (
          <button
            key={s}
            onClick={() => setSide(s)}
            className={cn(
              'relative z-10 py-2.5 text-sm font-medium capitalize transition-colors',
              side === s
                ? (s === 'buy' ? 'text-success' : 'text-danger')
                : 'text-muted hover:text-text'
            )}
          >
            {s} gold
          </button>
        ))}
      </div>

      {/* Amount input */}
      <label className="block text-xs uppercase tracking-[0.16em] text-subtle mb-2">
        Amount in grams
      </label>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          step="0.001"
          min="0"
          value={grams}
          onChange={(e) => setGrams(e.target.value)}
          placeholder="0.000"
          className="input font-display text-3xl tabular pr-16"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted text-sm">g</span>
      </div>

      {/* Quick presets */}
      <div className="grid grid-cols-4 gap-2 mt-3">
        {[0.5, 1, 2, 5].map((g) => (
          <button
            key={g}
            onClick={() => setGrams(String(g))}
            className="py-1.5 text-xs rounded-lg bg-elevated text-muted hover:text-text hover:bg-surface border border-border transition-colors tabular"
          >
            {g} g
          </button>
        ))}
      </div>

      {/* Available balance */}
      <div className="mt-5 p-3 rounded-xl bg-elevated/50 border border-border text-xs space-y-1.5">
        <div className="flex justify-between">
          <span className="text-muted">Available cash</span>
          <span className="text-text tabular">{formatUSD(wallet.cash_balance)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Available gold</span>
          <span className="text-text tabular">{formatGold(wallet.gold_milligrams)}</span>
        </div>
      </div>

      {/* Order summary */}
      <div className="my-6 h-px bg-border" />
      <div className="space-y-2 text-sm">
        <Row label="Price"    value={tick ? `${formatUSD(tick.p18)} / g` : '—'} />
        <Row label="Subtotal" value={formatUSD(subtotalCents)} />
        <Row label="Fee (0.5%)" value={formatUSD(feeCents)} muted />
        <div className="my-3 h-px bg-border" />
        <Row
          label={side === 'buy' ? 'You pay' : 'You receive'}
          value={formatUSD(totalCents)}
          big
        />
      </div>

      {insufficient && mgValue > 0 && (
        <div className="mt-4 flex items-center gap-2 text-xs text-danger">
          <AlertCircle className="w-4 h-4" />
          <span>{side === 'buy' ? 'Insufficient cash balance.' : 'Insufficient gold balance.'}</span>
        </div>
      )}

      <button
        onClick={submit}
        disabled={!mgValue || placeMutation.isPending}
        className={cn(
          'mt-6 w-full btn-primary py-3.5 text-base',
          side === 'sell' && '!bg-danger hover:!bg-danger/90'
        )}
      >
        {placeMutation.isPending
          ? 'Processing...'
          : <>
              {side === 'buy' ? 'Confirm purchase' : 'Confirm sale'}
              <ArrowRight className="w-4 h-4" />
            </>
        }
      </button>
    </div>
  )
}

function Row({ label, value, muted, big }) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? 'text-subtle' : 'text-muted'}>{label}</span>
      <span className={cn(
        'tabular',
        big ? 'text-xl font-display text-text' : 'text-text'
      )}>{value}</span>
    </div>
  )
}
