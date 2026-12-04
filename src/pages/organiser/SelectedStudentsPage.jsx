import { MessageSquare, Phone, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatDate, formatTimeDisplay, getInitials } from '../../utils/formatters'

export default function SelectedStudentsPage() {
  const { user } = useAuth()
  const { jobs, applications, studentProfiles, updateAttendanceStatus } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const myJobs = jobs.filter((j) => j.organiserId === user?.profileId)
  const myJobIds = new Set(myJobs.map((j) => j.id))

  const selectedItems = applications
    .filter(
      (a) =>
        myJobIds.has(a.jobId) &&
        (a.status === 'Approved' || a.status === 'Completed')
    )
    .map((app) => ({
      app,
      job: myJobs.find((j) => j.id === app.jobId),
      student: studentProfiles[app.studentId],
    }))
    .filter((item) => item.job && item.student)

  const handleAttendanceChange = (app, status) => {
    updateAttendanceStatus(app.id, status)
    showToast({
      title: 'Attendance updated',
      message: `Marked ${status} for shift.`,
      type: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Selected Students</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Approved students assigned to your shifts, attendance status, and direct contact.
        </p>
      </div>

      {selectedItems.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No selected students yet"
          description="Approve student applications to assign them to your upcoming shifts."
          actionLabel="Review Applications"
          onAction={() => navigate('/organiser/applications')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {selectedItems.map(({ app, job, student }) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {getInitials(student.name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{student.name}</h3>
                    <p className="text-xs text-slate-500">{student.college}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge status={app.status}>{app.status}</Badge>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-xs space-y-1.5">
                <p className="font-semibold text-slate-800">{job.title}</p>
                <p className="text-slate-600">
                  {formatDate(job.date)} • {formatTimeDisplay(job.startTime)} –{' '}
                  {formatTimeDisplay(job.endTime)}
                </p>
                <p className="text-emerald-700 font-medium flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {student.phone} • {student.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-600">Attendance:</span>
                  <select
                    value={app.attendanceStatus || 'Scheduled'}
                    onChange={(e) => handleAttendanceChange(app, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>

                <Button
                  size="sm"
                  variant="outlineBlue"
                  onClick={() => navigate('/organiser/messages')}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Message Student
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
