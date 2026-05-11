/**
 * English / USD formatting helpers.
 * Backend stores cash as USD cents (integer), gold as milligrams (decimal).
 */

/** USD cents → "$X,XXX.XX" */
export const formatUSD = (cents, opts = {}) => {
  if (cents == null || isNaN(cents)) return '—'
  const dollars = Number(cents) / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: opts.decimals ?? 2,
    maximumFractionDigits: opts.decimals ?? 2,
  }).format(dollars)
}

/** USD cents → compact: "$1.2K", "$3.4M" */
export const formatUSDCompact = (cents) => {
  if (cents == null || isNaN(cents)) return '—'
  const dollars = Number(cents) / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(dollars)
}

/** milligrams → smart "12.345 g" or "850 mg" */
export const formatGold = (mg) => {
  const m = Number(mg)
  if (isNaN(m)) return '—'
  if (m >= 1000) {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(m / 1000) + ' g'
  }
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(m) + ' mg'
}

export const formatNumber = (n, decimals = 0) => {
  if (n == null || isNaN(n)) return '—'
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(n))
}

export const formatPercent = (n, decimals = 2) => {
  if (n == null || isNaN(n)) return '—'
  const sign = n > 0 ? '+' : ''
  return sign + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(n)) + '%'
}

export const formatDate = (iso) => {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export const formatTime = (iso) => {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).format(new Date(iso))
}

export const formatRelative = (iso) => {
  if (!iso) return '—'
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

/** clsx-lite */
export const cn = (...classes) => classes.filter(Boolean).join(' ')
