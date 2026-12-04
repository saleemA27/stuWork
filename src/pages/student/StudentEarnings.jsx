import { CheckCircle2, Clock, Wallet } from 'lucide-react'
import Badge from '../../components/common/Badge'
import EarningsChart from '../../components/common/EarningsChart'
import EmptyState from '../../components/common/EmptyState'
import StatCard from '../../components/common/StatCard'
import { useAppData } from '../../context/useAppData'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function StudentEarnings() {
  const { studentEarnings } = useAppData()

  const totalEarned = studentEarnings.totalEarnings || 0
  const currentMonthEarned = studentEarnings.currentMonthEarnings || 0
  const pendingTotal = studentEarnings.pendingPaymentsTotal || 0
  const pendingCount = studentEarnings.pendingCount || 0
  const completedCount = studentEarnings.completedJobsCount || 0
  const history = studentEarnings.history || []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Earnings"
          value={totalEarned}
          prefix="₹"
          icon={Wallet}
          color="blue"
          subtitle="Completed shift payouts"
        />
        <StatCard
          title="This Month"
          value={currentMonthEarned}
          prefix="₹"
          icon={CheckCircle2}
          color="green"
          subtitle="Earned in current month"
          delay={0.05}
        />
        <StatCard
          title="Pending Payments"
          value={pendingTotal}
          prefix="₹"
          icon={Clock}
          color="amber"
          subtitle={`${pendingCount} approved upcoming shift(s)`}
          delay={0.1}
        />
        <StatCard
          title="Completed Shifts"
          value={completedCount}
          icon={CheckCircle2}
          color="indigo"
          subtitle="Credited to your ledger"
          delay={0.15}
        />
      </div>

      <EarningsChart data={studentEarnings.monthlyChart} title="Earnings Over Last 6 Months" />

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-900">Payment History</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Only completed shifts are credited to your total and monthly earnings.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Wallet}
              title="No payment records yet"
              description="Once you are approved for a shift or complete a job, your payout tracking will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Job Title</th>
                  <th className="px-6 py-3.5">Organiser</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Method</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {history.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{pay.jobTitle}</td>
                    <td className="px-6 py-4 text-slate-600">{pay.organiserName}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(pay.date)}</td>
                    <td className="px-6 py-4 text-slate-500">{pay.method}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={pay.status}>{pay.status}</Badge>
                    </td>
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
