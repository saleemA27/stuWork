import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Lock,
  Phone,
  XCircle,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import RatingStars from '../../components/common/RatingStars'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatDate, formatTimestamp, getInitials } from '../../utils/formatters'

export default function OrganiserApplicationsPage() {
  const { user } = useAuth()
  const { jobs, applications, studentProfiles, decideApplication } = useAppData()
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()

  const myJobs = useMemo(
    () => jobs.filter((j) => j.organiserId === user?.profileId),
    [jobs, user?.profileId]
  )

  const [jobFilter, setJobFilter] = useState(searchParams.get('jobId') || 'All')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredApps = useMemo(() => {
    const myJobIds = new Set(myJobs.map((j) => j.id))
    return applications
      .filter((a) => myJobIds.has(a.jobId))
      .filter((a) => (jobFilter === 'All' ? true : a.jobId === jobFilter))
      .filter((a) => (statusFilter === 'All' ? true : a.status === statusFilter))
      .map((app) => ({
        app,
        job: myJobs.find((j) => j.id === app.jobId),
        student: studentProfiles[app.studentId],
      }))
      .filter((item) => item.job && item.student)
      .sort((a, b) => new Date(b.app.appliedAt) - new Date(a.app.appliedAt))
  }, [applications, myJobs, jobFilter, statusFilter, studentProfiles])

  const handleDecision = (item, decision) => {
    decideApplication(item.app.id, decision)
    showToast({
      title: decision === 'Approved' ? 'Student Approved!' : 'Application Rejected',
      message:
        decision === 'Approved'
          ? `${item.student.name} has been added to Selected Students and notified. Messaging is now enabled.`
          : `${item.student.name}'s application for ${item.job.title} was declined.`,
      type: decision === 'Approved' ? 'success' : 'info',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Applications Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review student skills, academic background, and ratings before approving shifts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Posted Jobs</option>
            {myJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            {['All', 'Pending', 'Approved', 'Rejected', 'Completed'].map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications match this filter"
          description="Applications from college students will appear here as soon as they apply to your active job listings."
        />
      ) : (
        <div className="space-y-4">
          {filteredApps.map((item) => {
            const { app, job, student } = item
            const contactAuthorised = app.status === 'Approved' || app.status === 'Completed'

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {student.avatar ? (
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="h-14 w-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-base font-bold text-white">
                        {getInitials(student.name)}
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{student.name}</h3>
                        <Badge status={app.status}>{app.status}</Badge>
                      </div>
                      <p className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                        {student.college} • {student.course}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <RatingStars rating={student.rating || 5} />
                          <strong className="text-slate-700">{student.rating || 5.0}</strong>
                        </span>
                        <span>• {student.completedShifts || 0} completed shifts</span>
                        <span>• Applied {formatTimestamp(app.appliedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2 text-xs shrink-0">
                    <p className="text-slate-500">Applying for</p>
                    <p className="font-bold text-blue-800">{job.title}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(job.date)}</p>
                  </div>
                </div>

                {/* Skills & Experience */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 rounded-xl bg-slate-50/80 border border-slate-100 p-4 text-xs">
                  <div>
                    <p className="font-semibold text-slate-700 mb-1.5">Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(student.skills || []).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-slate-700 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 mb-1">Previous Job History</p>
                    <p className="text-slate-600 leading-relaxed">
                      {student.experience || 'First shift on StuWork.'}
                    </p>
                  </div>
                </div>

                {app.note && (
                  <p className="text-xs text-slate-600 bg-blue-50/30 border border-blue-100 rounded-xl px-4 py-2.5">
                    <strong className="text-slate-800">Applicant Note:</strong> “{app.note}”
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="text-xs">
                    {contactAuthorised ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                        <Phone className="h-3.5 w-3.5" />
                        Contact authorised: {student.phone} • {student.email}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                        Contact information unlocks once you approve this student.
                      </span>
                    )}
                  </div>

                  {app.status === 'Pending' && (
                    <div className="flex items-center gap-2.5 shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDecision(item, 'Rejected')}
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleDecision(item, 'Approved')}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve / Select
                      </Button>
                    </div>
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
