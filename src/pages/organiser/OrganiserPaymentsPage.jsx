import { useState } from 'react'
import { CheckCircle2, Clock, Wallet, XCircle } from 'lucide-react'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import StatCard from '../../components/common/StatCard'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatCurrency, formatDate } from '../../utils/formatters'

const PAYOUT_STATUS_OPTIONS = ['Paid', 'Not Paid', 'Pending']

export default function OrganiserPaymentsPage() {
  const { user } = useAuth()
  const { payments, updatePaymentStatus } = useAppData()
  const { showToast } = useToast()
  const [updatingId, setUpdatingId] = useState(null)

  const myPayments = payments
    .filter((p) => !p.organiserId || p.organiserId === user?.profileId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const totalPaid = myPayments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

  const totalPending = myPayments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

  const totalNotPaid = myPayments
    .filter((p) => p.status === 'Not Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

  const handleStatusChange = async (pay, nextStatus) => {
    if (pay.status === nextStatus) return
    setUpdatingId(pay.id)
    try {
      await updatePaymentStatus(pay.id, nextStatus)
      showToast({
        title: `Payout marked ${nextStatus}`,
        message: `Updated ${pay.studentName} (${pay.jobTitle}) to ${nextStatus}.`,
        type: 'success',
      })
    } catch (err) {
      showToast({
        title: 'Update failed',
        message: err.message || 'Could not update payout status.',
        type: 'error',
      })
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Payout Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Track and update student shift payout statuses after completed work.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Paid"
          value={totalPaid}
          prefix="₹"
          icon={CheckCircle2}
          color="green"
          subtitle="Settled student shifts"
        />
        <StatCard
          title="Pending"
          value={totalPending}
          prefix="₹"
          icon={Clock}
          color="amber"
          subtitle="Awaiting payout"
          delay={0.05}
        />
        <StatCard
          title="Not Paid"
          value={totalNotPaid}
          prefix="₹"
          icon={XCircle}
          color="indigo"
          subtitle="Unpaid completed shifts"
          delay={0.1}
        />
        <StatCard
          title="Total Records"
          value={myPayments.length}
          icon={Wallet}
          color="blue"
          subtitle="Approved & completed students"
          delay={0.15}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-900">Student Shift Payouts</h3>
        </div>

        {myPayments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Wallet}
              title="No payout records yet"
              description="Approve students or mark shifts completed to manage shift payouts here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Job</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {myPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">{pay.studentName}</td>
                    <td className="px-6 py-4 text-slate-600">{pay.jobTitle}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(pay.date)}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={pay.status}>{pay.status}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      {pay.canUpdateStatus ? (
                        <select
                          aria-label={`Payout status for ${pay.studentName}`}
                          value={pay.status}
                          disabled={updatingId === pay.id}
                          onChange={(e) => handleStatusChange(pay, e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none disabled:opacity-50 cursor-pointer"
                        >
                          {PAYOUT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-slate-400">Complete shift first</span>
                      )}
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
