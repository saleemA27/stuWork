import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import Button from '../common/Button'
import Logo from '../common/Logo'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const dashboardPath =
    user?.role === 'organiser'
      ? '/organiser/overview'
      : user?.role === 'student'
      ? '/student/overview'
      : '/select-role'

  const handleAnchor = (hash) => {
    setMobileOpen(false)
    if (location.pathname !== '/') {
      navigate(`/${hash}`)
      setTimeout(() => {
        const el = document.querySelector(hash)
        el?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
    } else {
      const el = document.querySelector(hash)
      el?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo to="/" />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <Link to="/jobs" className="hover:text-blue-600 transition-colors">
            Find Jobs
          </Link>
          <button
            type="button"
            onClick={() => handleAnchor('#how-it-works')}
            className="hover:text-blue-600 transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleAnchor('#about-us')}
            className="hover:text-blue-600 transition-colors cursor-pointer"
          >
            About Us
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Button onClick={() => navigate(dashboardPath)}>
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/auth')}>
                Login
              </Button>
              <Button onClick={() => navigate('/auth')}>
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4 text-sm font-medium text-slate-700">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-slate-50"
              >
                Home
              </Link>
              <Link
                to="/jobs"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-slate-50"
              >
                Find Jobs
              </Link>
              <button
                type="button"
                onClick={() => handleAnchor('#how-it-works')}
                className="text-left rounded-xl px-3 py-2.5 hover:bg-slate-50 cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleAnchor('#about-us')}
                className="text-left rounded-xl px-3 py-2.5 hover:bg-slate-50 cursor-pointer"
              >
                About Us
              </button>
              <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
                {isAuthenticated ? (
                  <Button
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false)
                      navigate(dashboardPath)
                    }}
                  >
                    Go to Dashboard
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/auth')
                    }}
                  >
                    Login / Get Started
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
