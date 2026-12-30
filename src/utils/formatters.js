const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * Format a numeric INR value using Indian digit grouping (e.g. "₹1,42,00,000").
 */
export function formatCurrencyINR(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—'
  return inrFormatter.format(amount)
}

/**
 * Format an INR capital figure concisely in Crores or Lakhs (e.g. "₹1.42 Cr", "₹15 L").
 */
export function formatCompactINR(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return ''
  if (amount >= 1e7) {
    const cr = amount / 1e7
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, '')} Cr`
  }
  if (amount >= 1e5) {
    const lakhs = amount / 1e5
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2).replace(/\.?0+$/, '')} L`
  }
  return inrFormatter.format(amount)
}

/**
 * Format an ISO YYYY-MM-DD date string safely in UTC (no timezone shift).
 */
export function formatIncorporatedDate(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '—'
  }
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)))
}
