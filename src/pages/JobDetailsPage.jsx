import { useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import ApplyJobModal from '../components/common/ApplyJobModal'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import RatingStars from '../components/common/RatingStars'
import Navbar from '../components/layout/Navbar'
import { useAppData } from '../context/useAppData'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { formatCurrency, formatDate, formatTimeDisplay } from '../utils/formatters'

export default function JobDetailsPage({ embedded = false }) {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const { jobs, applications, organiserProfiles, applyForJob, withdrawApplication } = useAppData()
  const { isAuthenticated, user } = useAuth()
  const { showToast } = useToast()
  const [applyModalOpen, setApplyModalOpen] = useState(false)

  const job = jobs.find((j) => j.id === jobId)
  const organiser = job ? organiserProfiles[job.organiserId] : null

  const myApplication =
    user?.role === 'student' && job
      ? applications.find(
          (a) =>
            a.jobId === job.id &&
            a.studentId === user.profileId &&
            a.status !== 'Cancelled'
        )
      : null

  const approvedCount = job
    ? applications.filter((a) => a.jobId === job.id && a.status === 'Approved').length
    : 0
  const spotsLeft = job ? Math.max(0, Number(job.vacancies || 0) - approvedCount) : 0

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      showToast({
        title: 'Sign in required',
        message: 'Sign in as a Student to apply for this shift.',
        type: 'info',
      })
      navigate('/auth', { state: { from: `/jobs/${jobId}`, preferredRole: 'student' } })
      return
    }
    if (user?.role !== 'student') {
      showToast({
        title: 'Student role required',
        message: 'Switch to a Student account to apply for shifts.',
        type: 'error',
      })
      return
    }
    setApplyModalOpen(true)
  }

  const handleConfirmApply = async (targetJob, note) => {
    const res = await applyForJob(targetJob.id, note)
    if (res?.error) {
      showToast({ title: 'Unable to apply', message: res.error, type: 'error' })
    } else {
      showToast({
        title: 'Application submitted!',
        message: `${targetJob.organiserName} will review your profile shortly.`,
        type: 'success',
      })
    }
    setApplyModalOpen(false)
  }

  const handleWithdraw = () => {
    if (!myApplication) return
    withdrawApplication(myApplication.id)
    showToast({
      title: 'Application withdrawn',
      message: `Your application for ${job.title} has been cancelled.`,
      type: 'info',
    })
  }

  const content = !job ? (
    <EmptyState
      icon={Building2}
      title="Job shift not found"
      description="This job listing may have been removed or the link is outdated."
      actionLabel="Back to Jobs"
      onAction={() => navigate(embedded ? '/student/find-jobs' : '/jobs')}
    />
  ) : (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(embedded ? '/student/find-jobs' : '/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to job listings
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="blue">{job.category}</Badge>
              <Badge variant="neutral">{job.duration}</Badge>
              <Badge status={job.status}>{job.status}</Badge>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
                <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 font-medium">
                  <span>{job.organiserName}</span>
                  {job.organiserVerified && (
                    <span className="inline-flex items-center gap-1 text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-left sm:text-right shrink-0">
                <p className="text-2xl font-extrabold text-blue-700">
                  {formatCurrency(job.payment)}
                </p>
                <p className="text-xs font-medium text-blue-600">Total Shift Payment</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Working Date & Duration</p>
                  <p className="font-semibold text-slate-900">
                    {formatDate(job.date)} ({job.duration})
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Shift Timing</p>
                  <p className="font-semibold text-slate-900">
                    {formatTimeDisplay(job.startTime)} – {formatTimeDisplay(job.endTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Exact Job Location</p>
                  <p className="font-semibold text-slate-900">{job.location}</p>
                  {job.mapLink && (
                    <a
                      href={job.mapLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline mt-0.5"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Vacancies</p>
                  <p className="font-semibold text-slate-900">
                    {job.vacancies} students required ({spotsLeft} remaining)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Job Description
                </h2>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">{job.description}</p>
              </div>

              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Required Skills
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(job.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Organiser Instructions
                </h2>
                <p className="mt-1.5 text-sm text-amber-950/80 leading-relaxed">
                  {job.instructions || 'Arrive 15 minutes early and carry your student ID card.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Apply Box + Organiser Details */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Apply for This Shift</h3>

            {myApplication ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">Application Status</span>
                  <Badge status={myApplication.status}>{myApplication.status}</Badge>
                </div>
                {myApplication.status === 'Pending' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full text-rose-600 hover:bg-rose-50"
                    onClick={handleWithdraw}
                  >
                    Withdraw Application
                  </Button>
                )}
                {myApplication.status === 'Approved' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate('/student/messages')}
                  >
                    Message Organiser
                  </Button>
                )}
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Applying does not automatically assign the shift. The organiser reviews your
                  profile and approves selected students.
                </p>
                <Button
                  size="lg"
                  className="w-full"
                  disabled={job.status !== 'active'}
                  onClick={handleApplyClick}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {job.status === 'active' ? 'Apply Now' : `Listing ${job.status}`}
                </Button>
              </>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Contact details unlock cleanly upon organiser approval.</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">About the Organiser</h3>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  {organiser?.name || job.organiserName}
                  {(organiser?.verified || job.organiserVerified) && (
                    <BadgeCheck className="h-4 w-4 text-blue-600" />
                  )}
                </p>
                <p className="text-xs text-slate-500">{organiser?.category || job.category}</p>
              </div>
              {organiser?.rating && (
                <div className="flex items-center gap-1">
                  <RatingStars rating={organiser.rating} />
                  <span className="text-xs font-semibold text-slate-700">{organiser.rating}</span>
                </div>
              )}
            </div>

            {organiser?.description && (
              <p className="text-xs text-slate-600 leading-relaxed">{organiser.description}</p>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {organiser?.address ? `${organiser.address}, ${organiser.city}` : job.location}
              </p>
              {myApplication?.status === 'Approved' && job.contactInfo && (
                <p className="flex items-center gap-1.5 text-blue-700 font-medium">
                  <Phone className="h-3.5 w-3.5" />
                  {job.contactInfo}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ApplyJobModal
        job={job}
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        onConfirm={handleConfirmApply}
      />
    </div>
  )

  if (embedded) return content

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
    </div>
  )
}
