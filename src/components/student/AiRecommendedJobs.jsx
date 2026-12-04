import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BadgeCheck,
  Calendar,
  Clock,
  MapPin,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { getAiRecommendationsApi } from '../../services/recommendationApi'
import { formatCurrency, formatDate, formatTimeDisplay } from '../../utils/formatters'
import ApplyJobModal from '../common/ApplyJobModal'
import Badge from '../common/Badge'
import Button from '../common/Button'
import EmptyState from '../common/EmptyState'
import { JobCardSkeleton } from '../common/Skeleton'

export default function AiRecommendedJobs() {
  const { token, user } = useAuth()
  const { applications, applyForJob } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [recommendations, setRecommendations] = useState([])
  const [aiPowered, setAiPowered] = useState(false)
  const [notice, setNotice] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(token))
  const [error, setError] = useState('')
  const [applyModalJob, setApplyModalJob] = useState(null)

  const handleRefresh = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const res = await getAiRecommendationsApi(token, { refresh: true })
      setRecommendations(res.recommendations || [])
      setAiPowered(Boolean(res.aiPowered))
      setNotice(res.notice || null)
    } catch (err) {
      setError(err.message || 'Could not load AI job recommendations.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    let active = true

    getAiRecommendationsApi(token)
      .then((res) => {
        if (!active) return
        setRecommendations(res.recommendations || [])
        setAiPowered(Boolean(res.aiPowered))
        setNotice(res.notice || null)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Could not load AI job recommendations.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const handleConfirmApply = async (job, note) => {
    const res = await applyForJob(job.id, note)
    if (res?.error) {
      showToast({ title: 'Could not apply', message: res.error, type: 'error' })
    } else {
      showToast({
        title: 'Application submitted',
        message: `Your application for ${job.title} has been sent to ${job.organiserName}.`,
        type: 'success',
      })
    }
    setApplyModalJob(null)
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">AI Recommended Jobs</h3>
            <Badge variant={aiPowered ? 'blue' : 'neutral'}>
              {aiPowered ? 'Gemini AI' : 'Smart Match'}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Matched to your skills, location, and availability using live jobs in MongoDB.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {notice && !loading && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-600">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((idx) => (
            <JobCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={Sparkles}
          title="Unable to load recommendations"
          description={error}
          actionLabel="Try Again"
          onAction={handleRefresh}
        />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No active recommendations right now"
          description="Update your skills and area in My Profile to get tailored shift matches."
          actionLabel="Update Profile"
          onAction={() => navigate('/student/profile')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map(({ job, matchPercentage, explanation }) => {
            const myApp = applications.find(
              (a) =>
                a.jobId === job.id &&
                a.studentId === user?.profileId &&
                a.status !== 'Cancelled'
            )

            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-blue-200 hover:shadow-sm transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Badge variant={matchPercentage >= 75 ? 'green' : 'blue'}>
                      {matchPercentage}% Match
                    </Badge>
                    <span className="text-sm font-bold text-blue-700">
                      {formatCurrency(job.payment)}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{job.title}</h4>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                    <span className="truncate">{job.organiserName}</span>
                    {job.organiserVerified && (
                      <BadgeCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    )}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {job.area}, {job.city}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {formatDate(job.date)} • {job.duration}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {formatTimeDisplay(job.startTime)} – {formatTimeDisplay(job.endTime)}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{job.vacancies} vacancies</span>
                    </p>
                  </div>

                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/50 p-2.5 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-blue-700">Why it matches: </span>
                    {explanation}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/student/jobs/${job.id}`)}
                  >
                    View Details
                  </Button>
                  {myApp ? (
                    <div className="flex-1 flex justify-center">
                      <Badge status={myApp.status} className="w-full justify-center py-1.5">
                        {myApp.status}
                      </Badge>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => setApplyModalJob(job)}
                    >
                      Apply
                    </Button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <ApplyJobModal
        job={applyModalJob}
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        onConfirm={handleConfirmApply}
      />
    </section>
  )
}
