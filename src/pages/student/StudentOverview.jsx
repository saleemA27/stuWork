import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EarningsChart from '../../components/common/EarningsChart'
import StatCard from '../../components/common/StatCard'
import AiRecommendedJobs from '../../components/student/AiRecommendedJobs'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { formatCurrency, formatDate, formatTimeDisplay, formatTimestamp } from '../../utils/formatters'

export default function StudentOverview() {
  const { user } = useAuth()
  const {
    jobs,
    applications,
    studentEarnings,
    myNotifications,
    currentStudentProfile,
  } = useAppData()
  const navigate = useNavigate()

  const myApps = applications.filter((a) => a.studentId === user?.profileId)

  const totalEarnings = studentEarnings.totalEarnings || 0
  const completedCount = studentEarnings.completedJobsCount || 0
  const activeApps = myApps.filter((a) => a.status === 'Approved')
  const pendingApps = myApps.filter((a) => a.status === 'Pending')

  const upcomingJobs = activeApps
    .map((app) => ({ app, job: jobs.find((j) => j.id === app.jobId) }))
    .filter((item) => item.job)

  const recentOpportunities = jobs
    .filter((j) => j.status === 'active')
    .slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Welcome back, {currentStudentProfile?.name || user?.name}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {currentStudentProfile?.college || 'Complete your student profile'} •{' '}
            {currentStudentProfile?.area || 'Bengaluru'}
          </p>
        </div>
        <Button onClick={() => navigate('/student/find-jobs')}>
          Browse New Shifts
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Earnings"
          value={totalEarnings}
          prefix="₹"
          icon={Wallet}
          color="blue"
          subtitle="Completed shift payouts"
        />
        <StatCard
          title="Jobs Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="green"
          subtitle="Verified shift history"
          delay={0.05}
        />
        <StatCard
          title="Active Jobs"
          value={activeApps.length}
          icon={CalendarCheck}
          color="indigo"
          subtitle="Approved upcoming shifts"
          delay={0.1}
        />
        <StatCard
          title="Pending Applications"
          value={pendingApps.length}
          icon={Clock}
          color="amber"
          subtitle="Awaiting organiser review"
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AiRecommendedJobs />

          <EarningsChart data={studentEarnings.monthlyChart} title="Monthly Earnings Trend" />

          {/* Recent Job Opportunities */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Recent Job Opportunities</h3>
                <p className="text-xs text-slate-500">Fresh short-term shifts around you</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/student/find-jobs')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentOpportunities.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No active jobs posted by organisers yet.
                </p>
              ) : (
                recentOpportunities.map((job) => (
                <div
                  key={job.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 truncate">{job.title}</p>
                      <Badge variant="neutral">{job.duration}</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>{job.organiserName}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.area}, {job.city}
                      </span>
                      <span>{formatDate(job.date)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-blue-700">
                      {formatCurrency(job.payment)}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(`/student/jobs/${job.id}`)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Jobs + Recent Activity */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Upcoming Approved Shifts</h3>
              <button
                type="button"
                onClick={() => navigate('/student/active-jobs')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Manage
              </button>
            </div>
            {upcomingJobs.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                No upcoming approved shifts yet. Apply for jobs to get scheduled!
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingJobs.map(({ app, job }) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{job.title}</p>
                      <Badge status={app.status}>{app.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-600">{job.organiserName}</p>
                    <p className="text-[11px] text-slate-500">
                      {formatDate(job.date)} • {formatTimeDisplay(job.startTime)} –{' '}
                      {formatTimeDisplay(job.endTime)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Recent Activity</h3>
            {myNotifications.length === 0 ? (
              <p className="text-xs text-slate-500">No recent activity yet.</p>
            ) : (
              <div className="space-y-3">
                {myNotifications.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-start gap-2.5 text-xs">
                    <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Briefcase className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">{item.title}</p>
                      <p className="text-slate-500 line-clamp-2 mt-0.5">{item.message}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {formatTimestamp(item.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
