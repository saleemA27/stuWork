import { useState } from 'react'
import { MessageSquarePlus, Star } from 'lucide-react'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import RatingStars from '../../components/common/RatingStars'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { formatTimestamp } from '../../utils/formatters'

export default function OrganiserReviewsPage() {
  const { user } = useAuth()
  const { applications, jobs, reviews, studentProfiles, submitReview } = useAppData()
  const { showToast } = useToast()

  const [reviewModalItem, setReviewModalItem] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const myJobs = jobs.filter((j) => j.organiserId === user?.profileId)
  const myJobIds = new Set(myJobs.map((j) => j.id))

  const awaitingReview = applications
    .filter((a) => myJobIds.has(a.jobId) && a.status === 'Completed')
    .filter(
      (a) =>
        !reviews.some(
          (r) =>
            r.jobId === a.jobId &&
            r.reviewerRole === 'organiser' &&
            r.targetId === a.studentId
        )
    )
    .map((app) => ({
      app,
      job: myJobs.find((j) => j.id === app.jobId),
      student: studentProfiles[app.studentId],
    }))
    .filter((i) => i.job && i.student)

  const receivedReviews = reviews.filter(
    (r) => r.targetRole === 'organiser' && r.targetId === user?.profileId
  )

  const givenReviews = reviews.filter(
    (r) => r.reviewerRole === 'organiser' && r.reviewerId === user?.profileId
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!reviewModalItem || !comment.trim()) return
    submitReview({
      jobId: reviewModalItem.job.id,
      jobTitle: reviewModalItem.job.title,
      targetRole: 'student',
      targetId: reviewModalItem.student.id,
      targetName: reviewModalItem.student.name,
      rating,
      comment,
    })
    showToast({
      title: 'Student review saved',
      message: `Rated ${reviewModalItem.student.name} ${rating}/5.`,
      type: 'success',
    })
    setReviewModalItem(null)
    setComment('')
    setRating(5)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Reviews & Ratings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Rate students after completed shifts and view feedback about your organisation.
        </p>
      </div>

      {/* Pending student reviews */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Completed Shifts Awaiting Your Review ({awaitingReview.length})
        </h3>
        {awaitingReview.length === 0 ? (
          <p className="text-xs text-slate-500">
            All completed student shifts have been reviewed.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {awaitingReview.map((item) => (
              <div
                key={item.app.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.student.name}</p>
                  <p className="text-xs text-slate-600">{item.job.title}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setReviewModalItem(item)
                    setRating(5)
                    setComment('')
                  }}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Rate Student
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Received */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Feedback from Students</h3>
          {receivedReviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No student reviews yet"
              description="Students can rate your organisation after completing a shift."
            />
          ) : (
            <div className="space-y-3">
              {receivedReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{rev.reviewerName}</p>
                    <RatingStars rating={rev.rating} />
                  </div>
                  <p className="text-[11px] text-blue-700 font-medium mt-0.5">{rev.jobTitle}</p>
                  <p className="text-xs text-slate-600 mt-2">{rev.comment}</p>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    {formatTimestamp(rev.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Given */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Reviews You Submitted</h3>
          {givenReviews.length === 0 ? (
            <p className="text-xs text-slate-500">You haven&apos;t reviewed any students yet.</p>
          ) : (
            <div className="space-y-3">
              {givenReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{rev.targetName}</p>
                    <RatingStars rating={rev.rating} />
                  </div>
                  <p className="text-[11px] text-blue-700 font-medium mt-0.5">{rev.jobTitle}</p>
                  <p className="text-xs text-slate-600 mt-2">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={Boolean(reviewModalItem)}
        onClose={() => setReviewModalItem(null)}
        title="Rate Student Performance"
        subtitle={
          reviewModalItem
            ? `${reviewModalItem.student.name} • ${reviewModalItem.job.title}`
            : ''
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Rating</label>
            <RatingStars rating={rating} interactive onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Comment</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Punctuality, communication, teamwork..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewModalItem(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit Review</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
