import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  PlusCircle,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EarningsChart from '../../components/common/EarningsChart'
import StatCard from '../../components/common/StatCard'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function OrganiserOverview() {
  const { user } = useAuth()
  const { jobs, applications, studentProfiles, currentOrganiserProfile } = useAppData()
  const navigate = useNavigate()

  const myJobs = jobs.filter((j) => j.organiserId === user?.profileId)
  const myJobIds = new Set(myJobs.map((j) => j.id))
  const myApplications = applications.filter((a) => myJobIds.has(a.jobId))

  const activeListings = myJobs.filter((j) => j.status === 'active')
  const completedJobs = myJobs.filter((j) => j.status === 'completed')
  const selectedStudents = myApplications.filter(
    (a) => a.status === 'Approved' || a.status === 'Completed'
  )

  const recentApps = [...myApplications]
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 4)

  const recentJobs = [...myJobs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4)

  const performanceData = [
    { label: 'Posted', amount: myJobs.length },
    { label: 'Active', amount: activeListings.length },
    { label: 'Applied', amount: myApplications.length },
    { label: 'Selected', amount: selectedStudents.length },
    { label: 'Done', amount: completedJobs.length },
    {
      label: 'Pending',
      amount: myApplications.filter((a) => a.status === 'Pending').length,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              {currentOrganiserProfile?.name || user?.name}
            </h2>
            {currentOrganiserProfile?.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified Organiser
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {currentOrganiserProfile?.category || 'Organisation'} •{' '}
            {currentOrganiserProfile?.city || 'Bengaluru'}
          </p>
        </div>
        <Button onClick={() => navigate('/organiser/post-job')}>
          <PlusCircle className="h-4 w-4" />
          Post a New Job
        </Button>
      </div>

      {/* 5 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Jobs Posted"
          value={myJobs.length}
          icon={Briefcase}
          color="blue"
        />
        <StatCard
          title="Active Listings"
          value={activeListings.length}
          icon={CheckCircle2}
          color="green"
          delay={0.05}
        />
        <StatCard
          title="Total Applications"
          value={myApplications.length}
          icon={ClipboardList}
          color="amber"
          delay={0.1}
        />
        <StatCard
          title="Students Selected"
          value={selectedStudents.length}
          icon={Users}
          color="indigo"
          delay={0.15}
        />
        <StatCard
          title="Completed Jobs"
          value={completedJobs.length}
          icon={CheckCircle2}
          color="green"
          delay={0.2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <EarningsChart
            data={performanceData}
            title="Hiring Funnel & Job Performance"
            unitPrefix=""
          />

          {/* Recently Posted Jobs */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Recently Posted Jobs</h3>
              <button
                type="button"
                onClick={() => navigate('/organiser/jobs')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Manage all
              </button>
            </div>
            {recentJobs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                You haven&apos;t posted any jobs yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentJobs.map((job) => {
                  const appCount = myApplications.filter((a) => a.jobId === job.id).length
                  return (
                    <div
                      key={job.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {job.title}
                          </p>
                          <Badge status={job.status}>{job.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDate(job.date)} • {job.area}, {job.city} •{' '}
                          {formatCurrency(job.payment)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-medium text-slate-600">
                          {appCount} applicant{appCount === 1 ? '' : 's'}
                        </span>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            navigate(`/organiser/applications?jobId=${job.id}`)
                          }
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Recent Applications</h3>
            <button
              type="button"
              onClick={() => navigate('/organiser/applications')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              All
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {recentApps.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              No student applications received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentApps.map((app) => {
                const student = studentProfiles[app.studentId]
                const job = myJobs.find((j) => j.id === app.jobId)
                return (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {student?.name || 'Student'}
                      </p>
                      <Badge status={app.status}>{app.status}</Badge>
                    </div>
                    <p className="text-xs text-blue-700 font-medium truncate">{job?.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {student?.college || 'College student'}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
