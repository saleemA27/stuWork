import { Briefcase, Edit3, PauseCircle, PlayCircle, PlusCircle, Trash2, Users, XCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function MyPostedJobsPage() {
  const { user } = useAuth()
  const { jobs, applications, updateJobStatus, deleteJob } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const myJobs = jobs
    .filter((j) => j.organiserId === user?.profileId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const handleTogglePause = (job) => {
    const next = job.status === 'paused' ? 'active' : 'paused'
    updateJobStatus(job.id, next)
    showToast({
      title: next === 'paused' ? 'Applications paused' : 'Applications resumed',
      message: `"${job.title}" is now ${next}.`,
      type: 'info',
    })
  }

  const handleClose = (job) => {
    updateJobStatus(job.id, 'closed')
    showToast({
      title: 'Listing closed',
      message: `"${job.title}" is no longer accepting applications.`,
      type: 'info',
    })
  }

  const handleDelete = (job) => {
    deleteJob(job.id)
    showToast({
      title: 'Job deleted',
      message: `"${job.title}" was removed.`,
      type: 'info',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Posted Jobs</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit details, pause applications, close filled listings, or review applicants.
          </p>
        </div>
        <Button onClick={() => navigate('/organiser/post-job')}>
          <PlusCircle className="h-4 w-4" />
          Post a Job
        </Button>
      </div>

      {myJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Create your first temporary shift listing to start receiving student applications."
          actionLabel="Post a Job"
          onAction={() => navigate('/organiser/post-job')}
        />
      ) : (
        <div className="space-y-4">
          {myJobs.map((job) => {
            const jobApps = applications.filter((a) => a.jobId === job.id)
            const approvedCount = jobApps.filter(
              (a) => a.status === 'Approved' || a.status === 'Completed'
            ).length

            return (
              <div
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <Badge status={job.status}>{job.status}</Badge>
                    <Badge variant="neutral">{job.duration}</Badge>
                  </div>
                  <p className="text-xs text-slate-600">
                    {formatDate(job.date)} • {job.area}, {job.city} •{' '}
                    <strong className="text-blue-700">{formatCurrency(job.payment)}</strong>
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                    <span>
                      Vacancies: <strong className="text-slate-800">{job.vacancies}</strong> (
                      {approvedCount} selected)
                    </span>
                    <span>
                      Applications: <strong className="text-slate-800">{jobApps.length}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    variant="outlineBlue"
                    size="sm"
                    onClick={() => navigate(`/organiser/applications?jobId=${job.id}`)}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Applicants ({jobApps.length})
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate(`/organiser/edit-job/${job.id}`)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>

                  {(job.status === 'active' || job.status === 'paused') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleTogglePause(job)}
                    >
                      {job.status === 'paused' ? (
                        <>
                          <PlayCircle className="h-3.5 w-3.5" />
                          Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="h-3.5 w-3.5" />
                          Pause
                        </>
                      )}
                    </Button>
                  )}

                  {job.status !== 'closed' && job.status !== 'completed' && (
                    <Button variant="secondary" size="sm" onClick={() => handleClose(job)}>
                      <XCircle className="h-3.5 w-3.5" />
                      Close
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50"
                    onClick={() => handleDelete(job)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
