import { Star } from 'lucide-react'

export default function RatingStars({
  rating = 5,
  interactive = false,
  onChange,
  size = 'sm',
}) {
  const iconSize = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating)
        if (!interactive) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            className="p-0.5 rounded hover:scale-110 transition-transform cursor-pointer"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`${iconSize} ${
                star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}
