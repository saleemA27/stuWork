import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, LogOut, Menu, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { getInitials } from '../../utils/formatters'
import Logo from '../common/Logo'
import NotificationBell from '../common/NotificationBell'

function SidebarContent({
  navItems,
  roleLabel,
  displayName,
  userEmail,
  userRole,
  isVerified,
  unreadMessagesCount,
  onLogout,
  onNavigate,
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
          <Logo to="/" size="sm" />
          <span className="rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
            {roleLabel}
          </span>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-11rem)]">
          {navItems.map((item) => {
            const Icon = item.icon
            const showMsgBadge = item.to.endsWith('/messages') && unreadMessagesCount > 0
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showMsgBadge && (
                  <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {unreadMessagesCount}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-slate-100 p-3 space-y-2">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <p className="truncate text-xs font-semibold text-slate-900">{displayName}</p>
              {userRole === 'organiser' && isVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              )}
            </div>
            <p className="truncate text-[11px] text-slate-500">{userEmail}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

export default function DashboardLayout({ navItems = [], roleLabel = 'Student' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { currentStudentProfile, currentOrganiserProfile, messages } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const profile = user?.role === 'organiser' ? currentOrganiserProfile : currentStudentProfile
  const displayName = profile?.name || user?.name || 'User'

  const unreadMessagesCount = messages.filter((m) => {
    if (user?.role === 'student') {
      return m.studentId === user.profileId && !m.readByStudent
    }
    if (user?.role === 'organiser') {
      return m.organiserId === user.profileId && !m.readByOrganiser
    }
    return false
  }).length

  const currentNav = navItems.find((item) => location.pathname.startsWith(item.to))

  const handleLogout = async () => {
    await logout()
    showToast({ title: 'Signed out', message: 'You have been logged out of StuWork.', type: 'info' })
    navigate('/')
  }

  const sidebarProps = {
    navItems,
    roleLabel,
    displayName,
    userEmail: user?.email,
    userRole: user?.role,
    isVerified: Boolean(profile?.verified),
    unreadMessagesCount,
    onLogout: handleLogout,
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile Slide-In Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-3 z-20 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent {...sidebarProps} onNavigate={() => setMobileMenuOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-bold text-slate-900">
                {currentNav?.label || `${roleLabel} Dashboard`}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
