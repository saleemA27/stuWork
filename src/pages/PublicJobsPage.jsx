import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ApplyJobModal from '../components/common/ApplyJobModal'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import JobCard from '../components/common/JobCard'
import { JobCardSkeleton } from '../components/common/Skeleton'
import Navbar from '../components/layout/Navbar'
import { useAppData } from '../context/useAppData'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { CITIES, JOB_CATEGORIES, JOB_DURATIONS } from '../utils/formatters'

export default function PublicJobsPage({ embedded = false }) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { jobs, applications, applyForJob } = useAppData()
  const { isAuthenticated, user } = useAuth()
  const { showToast } = useToast()

  const [titleQuery, setTitleQuery] = useState('')
  const [locationQuery, setLocationQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState('All')
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  )
  const [selectedDuration, setSelectedDuration] = useState('All')
  const [minPay, setMinPay] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [maxDistance, setMaxDistance] = useState('')
  const [showFilters, setShowFilters] = useState(true)
  const [isFiltering, setIsFiltering] = useState(true)
  const [applyModalJob, setApplyModalJob] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setIsFiltering(false), 260)
    return () => clearTimeout(timer)
  }, [])

  const activeJobs = useMemo(
    () => jobs.filter((job) => job.status === 'active'),
    [jobs]
  )

  const filteredJobs = useMemo(() => {
    return activeJobs.filter((job) => {
      if (
        titleQuery.trim() &&
        !`${job.title} ${job.organiserName} ${job.description}`
          .toLowerCase()
          .includes(titleQuery.trim().toLowerCase())
      ) {
        return false
      }
      if (
        locationQuery.trim() &&
        !`${job.location} ${job.area} ${job.city}`
          .toLowerCase()
          .includes(locationQuery.trim().toLowerCase())
      ) {
        return false
      }
      if (selectedCity !== 'All' && job.city !== selectedCity) return false
      if (selectedCategory !== 'All' && job.category !== selectedCategory) return false
      if (selectedDuration !== 'All' && job.duration !== selectedDuration) return false
      if (minPay && Number(job.payment) < Number(minPay)) return false
      if (selectedDate && job.date !== selectedDate) return false
      if (maxDistance && Number(job.distanceKm || 0) > Number(maxDistance)) return false
      return true
    })
  }, [
    activeJobs,
    titleQuery,
    locationQuery,
    selectedCity,
    selectedCategory,
    selectedDuration,
    minPay,
    selectedDate,
    maxDistance,
  ])

  const resetFilters = () => {
    setTitleQuery('')
    setLocationQuery('')
    setSelectedCity('All')
    setSelectedCategory('All')
    setSelectedDuration('All')
    setMinPay('')
    setSelectedDate('')
    setMaxDistance('')
  }

  const handleViewDetails = (job) => {
    if (embedded && user?.role === 'student') {
      navigate(`/student/jobs/${job.id}`)
    } else {
      navigate(`/jobs/${job.id}`)
    }
  }

  const handleOpenApply = (job) => {
    if (!isAuthenticated) {
      showToast({
        title: 'Sign in required',
        message: 'Please sign in as a Student to apply for shifts.',
        type: 'info',
      })
      navigate('/auth', { state: { from: `/jobs/${job.id}`, preferredRole: 'student' } })
      return
    }
    if (user?.role !== 'student') {
      showToast({
        title: 'Student account required',
        message: 'Only Student accounts can apply for shifts.',
        type: 'error',
      })
      return
    }
    setApplyModalJob(job)
  }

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

  const content = (
    <div className="space-y-6">
      {/* Header & Quick Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Find Flexible Student Jobs</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search 1-day, 2-day, and weekend shifts near your campus or neighbourhood.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={titleQuery}
              onChange={(e) => setTitleQuery(e.target.value)}
              placeholder="Search by job title or organiser (e.g. Hotel Service)..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="Search area or city (e.g. Whitefield, Koramangala)..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {showFilters && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {JOB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Duration
              </label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="All">Any Duration</option>
                {JOB_DURATIONS.map((dur) => (
                  <option key={dur} value={dur}>
                    {dur}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Min Payment (₹)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={minPay}
                onChange={(e) => setMinPay(e.target.value)}
                placeholder="e.g. 900"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Shift Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Max Distance (km)
              </label>
              <select
                value={maxDistance}
                onChange={(e) => setMaxDistance(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="">Any Distance</option>
                <option value="3">Within 3 km</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="15">Within 15 km</option>
              </select>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{filteredJobs.length}</strong> available
            shift{filteredJobs.length === 1 ? '' : 's'}
          </span>
          {(titleQuery ||
            locationQuery ||
            selectedCity !== 'All' ||
            selectedCategory !== 'All' ||
            selectedDuration !== 'All' ||
            minPay ||
            selectedDate ||
            maxDistance) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {isFiltering ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <JobCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching shifts found"
          description="Try widening your distance, changing the city or category, or clearing date filters."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredJobs.map((job) => {
            const myApp =
              user?.role === 'student'
                ? applications.find(
                    (a) =>
                      a.jobId === job.id &&
                      a.studentId === user.profileId &&
                      a.status !== 'Cancelled'
                  )
                : null
            const approvedCount = applications.filter(
              (a) => a.jobId === job.id && a.status === 'Approved'
            ).length

            return (
              <JobCard
                key={job.id}
                job={job}
                applicationStatus={myApp?.status}
                approvedCount={approvedCount}
                onViewDetails={handleViewDetails}
                onApply={handleOpenApply}
              />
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
    </div>
  )

  if (embedded) return content

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
    </div>
  )
}
