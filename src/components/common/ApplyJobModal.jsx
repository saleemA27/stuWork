import { useState } from 'react'
import { Calendar, Clock, MapPin } from 'lucide-react'
import { formatCurrency, formatDate, formatTimeDisplay } from '../../utils/formatters'
import Button from './Button'
import Modal from './Modal'

export default function ApplyJobModal({ job, isOpen, onClose, onConfirm }) {
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  if (!job) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (note.trim().length > 400) {
      setError('Please keep your note under 400 characters.')
      return
    }
    setError('')
    onConfirm(job, note)
    setNote('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Job Application"
      subtitle={`Applying to ${job.organiserName}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">{job.title}</h4>
            <span className="text-sm font-bold text-blue-700">{formatCurrency(job.payment)}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {job.area}, {job.city}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDate(job.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {formatTimeDisplay(job.startTime)} – {formatTimeDisplay(job.endTime)}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Short message to organiser (optional)
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share your relevant shift experience, availability, or arrival readiness..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
          <p className="mt-1.5 text-[11px] text-slate-500">
            Your application will be reviewed by {job.organiserName}. Messaging unlocks once approved.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Submit Application
          </Button>
        </div>
      </form>
    </Modal>
  )
}
