export const JOB_CATEGORIES = [
  'Hotel & Restaurant',
  'Event Staffing',
  'Retail & Shop Assistance',
  'Delivery Assistance',
  'Temporary Office Work',
  'Weekend Shifts',
]

export const JOB_DURATIONS = [
  '10 Hours',
  '12 Hours',
  '1 Day',
  '2 Days',
  'Weekend (Sat–Sun)',
]

export const CITIES = ['Bengaluru', 'Mysuru', 'Hyderabad', 'Pune']

export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(dateString) {
  if (!dateString) return 'TBD'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

export function formatTimestamp(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'SW'
}

export function calculateShiftHours(startTime, endTime, duration = '') {
  if (duration.includes('2 Days')) return 18
  if (duration.includes('Weekend')) return 16
  if (duration.includes('12 Hours')) return 12
  if (duration.includes('10 Hours')) return 10

  // Fallback rough parse for strings like "10:00" or "10 AM"
  const parseHour = (val) => {
    if (!val) return null
    if (val.includes(':')) {
      const [h, m] = val.split(':').map(Number)
      return h + (m || 0) / 60
    }
    return null
  }
  const start = parseHour(startTime)
  const end = parseHour(endTime)
  if (start !== null && end !== null && end > start) {
    return Math.round(end - start)
  }
  return 9
}

export function formatTimeDisplay(timeStr) {
  if (!timeStr) return ''
  // Already formatted like "10:00 AM"
  if (/AM|PM/i.test(timeStr)) return timeStr
  const [hStr, mStr = '00'] = timeStr.split(':')
  const hour = Number(hStr)
  if (Number.isNaN(hour)) return timeStr
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return mStr === '00' ? `${hour12} ${period}` : `${hour12}:${mStr} ${period}`
}
