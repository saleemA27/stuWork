const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  purple: 'bg-indigo-50 text-indigo-700 border-indigo-200',
}

function getStatusVariant(status = '') {
  const key = String(status).toLowerCase()
  if (['approved', 'active', 'paid', 'completed', 'present', 'verified'].includes(key)) {
    return 'green'
  }
  if (['pending', 'paused', 'scheduled', 'ongoing', 'draft'].includes(key)) {
    return 'amber'
  }
  if (['rejected', 'cancelled', 'closed', 'absent', 'not paid'].includes(key)) {
    return 'red'
  }
  return 'blue'
}

export default function Badge({ children, variant, status, className = '' }) {
  const resolved = variant || (status ? getStatusVariant(status) : 'neutral')
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        VARIANT_CLASSES[resolved] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  )
}
