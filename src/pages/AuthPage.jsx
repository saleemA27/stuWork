import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Logo from '../components/common/Logo'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { CITIES } from '../utils/formatters'

export default function AuthPage() {
  const {
    user,
    isAuthenticated,
    isLoading,
    login,
    registerStudent,
    registerOrganiser,
  } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const preferredRole = location.state?.preferredRole
  const [mode, setMode] = useState(() => (preferredRole ? 'register' : 'login'))
  const [role, setRole] = useState(() =>
    preferredRole === 'organiser' ? 'organiser' : 'student'
  )

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [college, setCollege] = useState('')
  const [organisationName, setOrganisationName] = useState('')
  const [city, setCity] = useState('Bengaluru')

  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user?.role) return
    const target =
      user.role === 'organiser' ? '/organiser/overview' : '/student/overview'
    navigate(target, { replace: true })
  }, [isLoading, isAuthenticated, user, navigate])

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.')
      return
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setFormError('Full name must be at least 2 characters.')
        return
      }
      if (role === 'organiser' && !organisationName.trim()) {
        setFormError('Please enter your organisation or business name.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        const res = await login({ email: normalizedEmail, password })
        showToast({
          title: `Welcome back, ${res.user.name}`,
          message: `Signed in as ${res.user.role}.`,
          type: 'success',
        })
      } else if (role === 'student') {
        const res = await registerStudent({
          fullName: fullName.trim(),
          email: normalizedEmail,
          password,
          phone: phone.trim(),
          college: college.trim(),
          city,
        })
        showToast({
          title: 'Student account created',
          message: `Welcome to StuWork, ${res.user.name}!`,
          type: 'success',
        })
      } else {
        const res = await registerOrganiser({
          fullName: fullName.trim(),
          email: normalizedEmail,
          password,
          phone: phone.trim(),
          organisationName: organisationName.trim(),
          city,
        })
        showToast({
          title: 'Organiser account created',
          message: `Welcome to StuWork, ${res.user.name}!`,
          type: 'success',
        })
      }
    } catch (err) {
      setFormError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white'

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex justify-center">
            <Logo to="/" size="lg" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            {mode === 'login' ? 'Sign in to StuWork' : 'Create your StuWork account'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {mode === 'login'
              ? 'One shared login for students and organisers.'
              : 'Choose your account type to get started.'}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5"
        >
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {mode === 'register' && (
              <>
                {/* Role Selection Cards */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Account Type *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        role === 'student'
                          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <GraduationCap
                        className={`h-4 w-4 mb-1 ${
                          role === 'student' ? 'text-blue-600' : 'text-slate-500'
                        }`}
                      />
                      <p className="text-xs font-bold text-slate-900">Student</p>
                      <p className="text-[11px] text-slate-500">Find flexible shifts</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('organiser')}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        role === 'organiser'
                          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <Building2
                        className={`h-4 w-4 mb-1 ${
                          role === 'organiser' ? 'text-blue-600' : 'text-slate-500'
                        }`}
                      />
                      <p className="text-xs font-bold text-slate-900">Organiser</p>
                      <p className="text-[11px] text-slate-500">Hire student crew</p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={role === 'student' ? 'e.g. Aarav Sharma' : 'e.g. Ramesh Rao'}
                      className={inputClass}
                    />
                  </div>
                </div>

                {role === 'student' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      College Name (optional)
                    </label>
                    <div className="relative">
                      <GraduationCap className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="e.g. RV College of Engineering, Bengaluru"
                        className={inputClass}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Organisation / Business Name *
                    </label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={organisationName}
                        onChange={(e) => setOrganisationName(e.target.value)}
                        placeholder="e.g. Hotel Rome"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98450 00000"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm text-slate-900 bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password *</label>
                {mode === 'login' && (
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    Forgot Password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {formError}
              </div>
            )}

            <Button type="submit" className="w-full py-2.5" disabled={submitting}>
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Sign In'
                : `Create ${role === 'student' ? 'Student' : 'Organiser'} Account`}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
