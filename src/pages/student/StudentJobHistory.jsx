import { useState } from 'react'
import { History, MessageSquarePlus } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import RatingStars from '../../components/common/RatingStars'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { calculateShiftHours, formatCurrency, formatDate } from '../../utils/formatters'

export default function StudentJobHistory() {
  const { user } = useAuth()
  const { applications, jobs, reviews, submitReview } = useAppData()
  const { showToast } = useToast()

  const [reviewTarget, setReviewTarget] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const completedList = applications
    .filter((a) => a.studentId === user?.profileId && a.status === 'Completed')
    .map((app) => ({
      app,
      job: jobs.find((j) => j.id === app.jobId),
      existingReview: reviews.find(
        (r) =>
          r.jobId === app.jobId &&
          r.reviewerRole === 'student' &&
          r.reviewerId === user?.profileId
      ),
    }))
    .filter((item) => item.job)
    .sort((a, b) => new Date(b.job.date) - new Date(a.job.date))

  const handleOpenReview = (item) => {
    setReviewTarget(item)
    setRating(5)
    setComment('')
  }

  const handleSubmitReview = (e) => {
    e.preventDefault()
    if (!reviewTarget || !comment.trim()) {
      showToast({
        title: 'Comment required',
        message: 'Please share a short review before submitting.',
        type: 'error',
      })
      return
    }
    submitReview({
      jobId: reviewTarget.job.id,
      jobTitle: reviewTarget.job.title,
      targetRole: 'organiser',
      targetId: reviewTarget.job.organiserId,
      targetName: reviewTarget.job.organiserName,
      rating,
      comment,
    })
    showToast({
      title: 'Review submitted',
      message: `Thank you for rating ${reviewTarget.job.organiserName}.`,
      type: 'success',
    })
    setReviewTarget(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Job History</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Completed shifts, hours worked, earned amounts, and organiser reviews.
        </p>
      </div>

      {completedList.length === 0 ? (
        <EmptyState
          icon={History}
          title="No completed jobs yet"
          description="After you finish a shift and the organiser marks it complete, it will be recorded here."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Job Name</th>
                  <th className="px-6 py-3.5">Organiser</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Hours Worked</th>
                  <th className="px-6 py-3.5">Amount Earned</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {completedList.map((item) => {
                  const hours = calculateShiftHours(
                    item.job.startTime,
                    item.job.endTime,
                    item.job.duration
                  )
                  return (
                    <tr key={item.app.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900">{item.job.title}</td>
                      <td className="px-6 py-4 text-slate-600">{item.job.organiserName}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(item.job.date)}</td>
                      <td className="px-6 py-4 text-slate-600">{hours} hrs</td>
                      <td className="px-6 py-4 font-bold text-emerald-700">
                        {formatCurrency(item.job.payment)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge status="Completed">Completed</Badge>
                      </td>
                      <td className="px-6 py-4">
                        {item.existingReview ? (
                          <div className="flex items-center gap-1.5">
                            <RatingStars rating={item.existingReview.rating} />
                            <span className="text-xs text-slate-500">Rated</span>
                          </div>
                        ) : (
                          <Button
                            variant="outlineBlue"
                            size="sm"
                            onClick={() => handleOpenReview(item)}
                          >
                            <MessageSquarePlus className="h-3.5 w-3.5" />
                            Rate Organiser
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Rate Organiser"
        subtitle={
          reviewTarget
            ? `${reviewTarget.job.organiserName} • ${reviewTarget.job.title}`
            : ''
        }
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Your Rating
            </label>
            <RatingStars rating={rating} interactive onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Feedback
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the shift coordination, clarity, and payment experience?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit Review</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
