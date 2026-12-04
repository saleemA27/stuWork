import { Calendar, CalendarCheck, Clock, MapPin, MessageSquare, Phone } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { formatCurrency, formatDate, formatTimeDisplay } from '../../utils/formatters'

export default function StudentActiveJobs() {
  const { user } = useAuth()
  const { applications, jobs, organiserProfiles } = useAppData()
  const navigate = useNavigate()

  const activeItems = applications
    .filter((a) => a.studentId === user?.profileId && a.status === 'Approved')
    .map((app) => ({
      app,
      job: jobs.find((j) => j.id === app.jobId),
      organiser: organiserProfiles[app.organiserId],
    }))
    .filter((item) => item.job)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Active Jobs</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Approved and upcoming shifts with verified organiser contact and check-in details.
        </p>
      </div>

      {activeItems.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No active shifts scheduled"
          description="Once an organiser approves your application, your upcoming shift details and contact info will appear here."
          actionLabel="Find Jobs"
          onAction={() => navigate('/student/find-jobs')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {activeItems.map(({ app, job, organiser }) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <Badge status={job.status === 'ongoing' ? 'Ongoing' : 'Approved'}>
                      {job.status === 'ongoing' ? 'Shift In Progress' : 'Confirmed Shift'}
                    </Badge>
                    <Badge variant="neutral">{app.attendanceStatus || 'Scheduled'}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  <p className="text-xs font-medium text-slate-600">{job.organiserName}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-blue-700">
                    {formatCurrency(job.payment)}
                  </p>
                  <p className="text-[11px] text-slate-500">{job.duration}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-100 p-4 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>{formatDate(job.date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>
                    {formatTimeDisplay(job.startTime)} – {formatTimeDisplay(job.endTime)}
                  </span>
                </div>
                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2 text-blue-800 font-medium">
                  <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>{job.contactInfo || organiser?.phone || 'Contact via in-app chat'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <Button
                  className="flex-1"
                  size="sm"
                  onClick={() => navigate('/student/messages')}
                >
                  <MessageSquare className="h-4 w-4" />
                  Message Organiser
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/student/jobs/${job.id}`)}
                >
                  Shift Instructions
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
