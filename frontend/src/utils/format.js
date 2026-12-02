const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// 5000.5 -> "ZMW 5,000.50"
export function formatZMW(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? `ZMW ${amountFormatter.format(value)}` : '—';
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

// "2026-01-15" -> "15 Jan 2026". Read as UTC so the day never shifts with the browser's timezone.
export function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? isoDate || '—' : dateFormatter.format(date);
}
