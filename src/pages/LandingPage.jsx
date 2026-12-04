import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coffee,
  GraduationCap,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Logo from '../components/common/Logo'
import RatingStars from '../components/common/RatingStars'
import Navbar from '../components/layout/Navbar'
import { useAppData } from '../context/useAppData'
import { formatCurrency, formatDate, formatTimeDisplay } from '../utils/formatters'

const CATEGORIES = [
  {
    name: 'Hotel & Restaurant',
    desc: 'Banquet servers, reception helpers & café staff',
    shifts: '1-Day & 10-Hr Shifts',
    icon: Coffee,
  },
  {
    name: 'Event Staffing',
    desc: 'Tech summits, fests, registration desks & ushers',
    shifts: '1 to 2-Day Gigs',
    icon: Sparkles,
  },
  {
    name: 'Retail & Shop Assistance',
    desc: 'Pop-up stores, billing counters & stock audits',
    shifts: 'Weekend & Seasonal',
    icon: ShoppingBag,
  },
  {
    name: 'Delivery Assistance',
    desc: 'Hyperlocal parcels & corporate gift dispatches',
    shifts: 'Flexible Hours',
    icon: Package,
  },
  {
    name: 'Temporary Office Work',
    desc: 'Data entry, document sorting & front-desk help',
    shifts: '10-Hr Daytime Shifts',
    icon: Briefcase,
  },
  {
    name: 'Weekend Shifts',
    desc: 'Saturday–Sunday gigs built around college classes',
    shifts: 'Sat & Sun Only',
    icon: CalendarClock,
  },
]

const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    meta: 'B.E. CS, RVCE Bengaluru',
    quote:
      'I picked up two weekend event shifts near Koramangala without missing a single lab. Got approved in hours and knew the exact timing upfront.',
    rating: 5,
    role: 'Student',
  },
  {
    name: 'Mr. Ramesh',
    meta: 'Banquet Manager, Hotel Rome (Whitefield)',
    quote:
      'Finding reliable 1-day banquet assistants used to take endless phone calls. With StuWork, we review verified student profiles and message them directly.',
    rating: 5,
    role: 'Organiser',
  },
  {
    name: 'Priya Nair',
    meta: 'BBA, Christ University',
    quote:
      'Every job card clearly shows location, pay, and shift hours. No guesswork or hidden agencies—just clean, transparent campus-friendly work.',
    rating: 5,
    role: 'Student',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { jobs } = useAppData()
  const featuredJobs = jobs.filter((j) => j.status === 'active').slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-blue-50/40 via-white to-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="lg:col-span-6 space-y-6"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
                  <MapPin className="h-3.5 w-3.5" />
                  Built for College Students in Bengaluru & Beyond
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                  Find Flexible Jobs.{' '}
                  <span className="text-blue-600">Earn on Your Schedule.</span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Discover short-term opportunities around you. Work when you want, earn what you
                  deserve.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Button size="lg" onClick={() => navigate('/jobs')} className="px-6 py-3 text-sm">
                    Find Jobs
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => navigate('/auth', { state: { preferredRole: 'organiser' } })}
                    className="px-6 py-3 text-sm"
                  >
                    Hire Students
                  </Button>
                </div>

                <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-200/70 max-w-md">
                  <div>
                    <p className="text-xl font-bold text-slate-900">1-Day</p>
                    <p className="text-xs text-slate-500">Short Shift Focus</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900">Verified</p>
                    <p className="text-xs text-slate-500">Local Organisers</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900">Direct</p>
                    <p className="text-xs text-slate-500">Shift Approval Chat</p>
                  </div>
                </div>
              </motion.div>

              {/* Visual Representation of Students Working & Shift Cards */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="lg:col-span-6"
              >
                <div className="relative rounded-3xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-7 shadow-sm">
                  {/* Top visual illustration banner */}
                  <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                          <GraduationCap className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">Campus Shift Match</p>
                          <p className="text-xs text-slate-500">Whitefield • Koramangala • Indiranagar</p>
                        </div>
                      </div>
                      <Badge variant="green">Approved</Badge>
                    </div>

                    {/* Featured Example Shift */}
                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                            Hotel & Restaurant • 1 Day
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-0.5">
                            Hotel Service Assistant
                          </h3>
                          <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                            Hotel Rome
                            <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
                            • Whitefield, Bengaluru
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-extrabold text-blue-700">₹900</p>
                          <p className="text-[11px] text-slate-500">10 AM – 8 PM</p>
                        </div>
                      </div>
                    </div>

                    {/* Student crew avatars + quick metrics */}
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">Zero Clashes</p>
                          <p className="text-[11px] text-slate-500">Weekend & 10-hr shifts</p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <Wallet className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">Transparent Pay</p>
                          <p className="text-[11px] text-slate-500">Clear shift rates</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How StuWork Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Simple 3-Step Workflow
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                How StuWork Works
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Built so students never sacrifice classes, and local organisers get dependable
                temporary help without agency overhead.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  title: 'Create Profile & Pick Role',
                  desc: 'Sign in with Google or email and choose whether you are a Student looking for shifts or an Organiser hiring temporary staff.',
                  icon: Users,
                },
                {
                  step: '02',
                  title: 'Apply or Review Applicants',
                  desc: 'Students filter shifts by city, area, date, and pay. Organisers inspect student skills and ratings before approving.',
                  icon: ShieldCheck,
                },
                {
                  step: '03',
                  title: 'Chat, Complete Shift & Review',
                  desc: 'Once approved, internal messaging unlocks for arrival details. After the shift, mark completion and exchange ratings.',
                  icon: CheckCircle2,
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.step}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-400">STEP {item.step}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Benefits for Students & Organisers */}
        <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  <GraduationCap className="h-4 w-4" />
                  For College Students
                </div>
                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  Earn extra income without hurting academics
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-slate-600">
                  {[
                    'Short 1-day, 2-day, 10-hour, and weekend-only shifts',
                    'Clear payout amounts, exact shift timings, and area distance upfront',
                    'Track application status from Pending to Approved and Completed',
                    'Direct in-app chat with approved organisers—no cold-calling needed',
                    'Build verified shift history and ratings for future opportunities',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Button onClick={() => navigate('/jobs')}>Browse Available Shifts</Button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  <Building2 className="h-4 w-4" />
                  For Event & Business Organisers
                </div>
                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  Staff events, cafés, and pop-ups in minutes
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-slate-600">
                  {[
                    'Post detailed temporary shifts with required skills and instructions',
                    'Review college details, past shifts, and ratings before approving',
                    'Control student contact access—only shared after you approve',
                    'Track selected crew attendance and mark shifts completed in one click',
                    'Save drafts, pause applications anytime, or close filled vacancies',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/auth', { state: { preferredRole: 'organiser' } })}
                  >
                    Post Your First Shift
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Job Categories */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Popular Categories
                </span>
                <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                  Short-Duration Shifts Across Industries
                </h2>
              </div>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Explore all shifts
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon
                return (
                  <motion.button
                    key={cat.name}
                    type="button"
                    whileHover={{ y: -3 }}
                    onClick={() => navigate(`/jobs?category=${encodeURIComponent(cat.name)}`)}
                    className="text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-200 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 bg-slate-100 rounded-full px-2.5 py-0.5">
                        {cat.shifts}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{cat.desc}</p>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Live Active Shifts Preview */}
        <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Live Listings Preview
              </span>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                Active Shifts Posted by Organisers
              </h2>
            </div>

            {featuredJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center max-w-xl mx-auto">
                <p className="text-sm font-semibold text-slate-800">
                  No active shifts posted yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Organisers can sign in to publish short-term shifts, which will appear here
                  immediately.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="blue">{job.category}</Badge>
                      <span className="text-base font-bold text-blue-700">
                        {formatCurrency(job.payment)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">{job.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      {job.organiserName}
                      {job.organiserVerified && (
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />
                      )}
                    </p>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {job.area}, {job.city}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatDate(job.date)} • {formatTimeDisplay(job.startTime)} –{' '}
                        {formatTimeDisplay(job.endTime)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                    >
                      View Shift Details
                    </Button>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Trusted by Campuses & Venues
              </span>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
                What Students & Organisers Say
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <RatingStars rating={item.rating} />
                      <Badge variant={item.role === 'Student' ? 'blue' : 'neutral'}>
                        {item.role}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">“{item.quote}”</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Us CTA */}
        <section id="about-us" className="py-16 bg-[#F8FAFC] border-t border-slate-200/70">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              About StuWork
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              StuWork was designed to bridge the gap between college students seeking financial
              independence through short shifts and local hotels, event collectives, and retail
              businesses in Bengaluru that need trustworthy temporary support.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => navigate('/auth')}>
                Get Started Now
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <Logo to="/" />
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Flexible 1-day, 2-day, and weekend part-time opportunities built around college
                schedules. Starting in Bengaluru.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <Link to="/jobs" className="hover:text-blue-600">
                    Find Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-blue-600">
                    Student & Organiser Login
                  </Link>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-blue-600">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
                Contact & Social
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  hello@stuwork.in
                </li>
                <li>Koramangala 4th Block, Bengaluru</li>
                <li className="flex items-center gap-3 pt-1 text-slate-500">
                  <a href="#about-us" className="hover:text-blue-600">
                    LinkedIn
                  </a>
                  <a href="#about-us" className="hover:text-blue-600">
                    Instagram
                  </a>
                  <a href="#about-us" className="hover:text-blue-600">
                    X / Twitter
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} StuWork. Built for student shift flexibility.</p>
            <p>Bengaluru • Mysuru • Hyderabad • Pune</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
