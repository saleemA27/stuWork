import { useState } from 'react'
import { Calendar, ClipboardList, ExternalLink, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatCurrency, formatDate, formatTimestamp } from '../../utils/formatters'

const STATUS_TABS = ['All', 'Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled']

export default function StudentApplications() {
  const { user } = useAuth()
  const { applications, jobs, withdrawApplication } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('All')

  const myApplications = applications
    .filter((a) => a.studentId === user?.profileId)
    .map((app) => ({ ...app, job: jobs.find((j) => j.id === app.jobId) }))
    .filter((item) => item.job)
    .filter((item) => (activeTab === 'All' ? true : item.status === activeTab))
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))

  const handleWithdraw = (app) => {
    withdrawApplication(app.id)
    showToast({
      title: 'Application withdrawn',
      message: `Withdrew application for ${app.job.title}.`,
      type: 'info',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Applications</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track review status from organisers and manage pending applications.
          </p>
        </div>
        <Button size="sm" onClick={() => navigate('/student/find-jobs')}>
          Find More Shifts
        </Button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveTab(status)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === status
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {myApplications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={`No ${activeTab === 'All' ? '' : activeTab.toLowerCase() + ' '}applications`}
          description="Browse available short-term jobs around your campus and submit an application."
          actionLabel="Explore Jobs"
          onAction={() => navigate('/student/find-jobs')}
        />
      ) : (
        <div className="space-y-3.5">
          {myApplications.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{item.job.title}</h3>
                  <Badge status={item.status}>{item.status}</Badge>
                </div>
                <p className="text-xs font-medium text-slate-600">{item.job.organiserName}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {item.job.area}, {item.job.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(item.job.date)} ({item.job.duration})
                  </span>
                  <span className="font-semibold text-blue-700">
                    {formatCurrency(item.job.payment)}
                  </span>
                </div>
                {item.note && (
                  <p className="text-xs text-slate-500 italic pt-1">Your note: “{item.note}”</p>
                )}
                <p className="text-[11px] text-slate-400">
                  Applied {formatTimestamp(item.appliedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/student/jobs/${item.job.id}`)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Job Details
                </Button>
                {item.status === 'Pending' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50"
                    onClick={() => handleWithdraw(item)}
                  >
                    Withdraw
                  </Button>
                )}
                {item.status === 'Approved' && (
                  <Button
                    variant="outlineBlue"
                    size="sm"
                    onClick={() => navigate('/student/messages')}
                  >
                    Message Organiser
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
