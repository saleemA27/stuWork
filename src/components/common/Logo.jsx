import { BriefcaseBusiness } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/', size = 'md' }) {
  const sizes = {
    sm: { box: 'h-8 w-8 rounded-lg', icon: 'h-4 w-4', text: 'text-lg' },
    md: { box: 'h-9 w-9 rounded-xl', icon: 'h-5 w-5', text: 'text-xl' },
    lg: { box: 'h-11 w-11 rounded-xl', icon: 'h-6 w-6', text: 'text-2xl' },
  }
  const s = sizes[size] || sizes.md

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${s.box} bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 group-hover:bg-blue-700 transition-colors`}
      >
        <BriefcaseBusiness className={s.icon} />
      </div>
      <span className={`${s.text} font-bold tracking-tight text-slate-900`}>
        Stu<span className="text-blue-600">Work</span>
      </span>
    </Link>
  )
}
