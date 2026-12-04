import { motion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

export default function EarningsChart({
  data = [],
  title = 'Monthly Overview',
  unitPrefix = '₹',
  emptyText = 'No completed shift earnings yet. Complete a shift to see your monthly chart.',
}) {
  const hasAnyValue = data.some((d) => Number(d.amount) > 0)
  const maxValue = Math.max(...data.map((d) => Number(d.amount) || 0), 1)

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">Recent 6-month trend</p>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
          {unitPrefix === '₹' ? 'INR' : 'Shifts'}
        </span>
      </div>

      {!hasAnyValue ? (
        <div className="h-44 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
          <BarChart3 className="h-6 w-6 text-slate-400 mb-2" />
          <p className="text-xs text-slate-500 max-w-xs">{emptyText}</p>
        </div>
      ) : (
        <div className="flex items-end justify-between gap-3 h-44 pt-4">
          {data.map((item, idx) => {
            const val = Number(item.amount) || 0
            const pct = val > 0 ? Math.max(8, Math.round((val / maxValue) * 100)) : 2
            return (
              <div
                key={item.label}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              >
                <div className="text-[11px] font-medium text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {unitPrefix === '₹' ? formatCurrency(val) : val}
                </div>
                <div className="w-full max-w-[38px] flex-1 flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                    className={`w-full rounded-t-lg transition-colors ${
                      val > 0
                        ? 'bg-blue-500/85 group-hover:bg-blue-600'
                        : 'bg-slate-200/70'
                    }`}
                    title={`${item.label}: ${unitPrefix === '₹' ? formatCurrency(val) : val}`}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">{item.label}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
