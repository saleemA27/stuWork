import { useState } from 'react'
import { CalendarClock, CheckCircle2, Play, XCircle } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatCurrency, formatDate, formatTimeDisplay } from '../../utils/formatters'

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function JobManagementPage() {
  const { user } = useAuth()
  const { jobs, applications, updateJobStatus } = useAppData()
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState('upcoming')

  const myJobs = jobs.filter((j) => j.organiserId === user?.profileId)

  const categorizedJobs = myJobs.filter((job) => {
    if (activeTab === 'upcoming') {
      return job.status === 'active' || job.status === 'paused' || job.status === 'closed'
    }
    return job.status === activeTab
  })

  const handleStatusChange = (job, nextStatus) => {
    updateJobStatus(job.id, nextStatus)
    if (nextStatus === 'completed') {
      showToast({
        title: 'Shift marked completed!',
        message: `Completed "${job.title}". Student shift history and payout ledger have been updated.`,
        type: 'success',
      })
    } else if (nextStatus === 'ongoing') {
      showToast({
        title: 'Shift marked ongoing',
        message: `"${job.title}" is now in progress.`,
        type: 'info',
      })
    } else {
      showToast({
        title: 'Job cancelled',
        message: `"${job.title}" was moved to Cancelled.`,
        type: 'info',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Job Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Track shift lifecycle from upcoming to ongoing and mark shifts completed to trigger
          payouts and reviews.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {categorizedJobs.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={`No ${activeTab} jobs`}
          description="Jobs in this lifecycle stage will appear here."
        />
      ) : (
        <div className="space-y-4">
          {categorizedJobs.map((job) => {
            const selectedCount = applications.filter(
              (a) =>
                a.jobId === job.id &&
                (a.status === 'Approved' || a.status === 'Completed')
            ).length

            return (
              <div
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <Badge status={job.status}>{job.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-600">
                    {formatDate(job.date)} • {formatTimeDisplay(job.startTime)} –{' '}
                    {formatTimeDisplay(job.endTime)} • {job.area}, {job.city}
                  </p>
                  <p className="text-xs text-slate-500">
                    Selected Crew: <strong className="text-slate-800">{selectedCount}</strong> /{' '}
                    {job.vacancies} • Pay per student:{' '}
                    <strong className="text-blue-700">{formatCurrency(job.payment)}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(job.status === 'active' || job.status === 'paused' || job.status === 'closed') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleStatusChange(job, 'ongoing')}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Start Shift
                    </Button>
                  )}

                  {job.status !== 'completed' && job.status !== 'cancelled' && (
                    <>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleStatusChange(job, 'completed')}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => handleStatusChange(job, 'cancelled')}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Job
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
