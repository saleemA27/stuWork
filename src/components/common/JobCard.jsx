import { motion } from 'framer-motion'
import {
  BadgeCheck,
  Calendar,
  Clock,
  MapPin,
  Users,
} from 'lucide-react'
import {
  formatCurrency,
  formatDate,
  formatTimeDisplay,
} from '../../utils/formatters'
import Badge from './Badge'
import Button from './Button'

export default function JobCard({
  job,
  applicationStatus,
  onViewDetails,
  onApply,
  approvedCount = 0,
}) {
  const remainingVacancies = Math.max(0, (Number(job.vacancies) || 0) - approvedCount)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-200 transition-all"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="blue">{job.category}</Badge>
              <Badge variant="neutral">{job.duration}</Badge>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">
              {job.title}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span>{job.organiserName}</span>
              {job.organiserVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" title="Verified Organiser" />
              )}
            </div>
          </div>

          <div className="text-right shrink-0 rounded-xl bg-blue-50/70 border border-blue-100 px-3 py-1.5">
            <p className="text-base font-bold text-blue-700">{formatCurrency(job.payment)}</p>
            <p className="text-[10px] font-medium text-blue-600/80 uppercase tracking-wide">
              Shift Pay
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {job.area}, {job.city}
              {job.distanceKm ? ` (${job.distanceKm} km)` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(job.date)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {formatTimeDisplay(job.startTime)} – {formatTimeDisplay(job.endTime)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {remainingVacancies > 0
                ? `${remainingVacancies} of ${job.vacancies} spots left`
                : `${job.vacancies} vacancies`}
            </span>
          </div>
        </div>

        <p className="mt-3.5 text-xs text-slate-500 leading-relaxed line-clamp-2">
          {job.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => onViewDetails?.(job)}
        >
          View Details
        </Button>

        {applicationStatus ? (
          <div className="flex-1 flex justify-center">
            <Badge status={applicationStatus} className="w-full justify-center py-1.5">
              {applicationStatus}
            </Badge>
          </div>
        ) : (
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={() => onApply?.(job)}
            disabled={job.status !== 'active'}
          >
            Apply for Job
          </Button>
        )}
      </div>
    </motion.div>
  )
}
