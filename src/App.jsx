import { MotionConfig } from 'framer-motion'
import {
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  History,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Search,
  Settings,
  Star,
  User,
  UserCheck,
  Wallet,
} from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MessagesWorkspace from './components/common/MessagesWorkspace'
import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import { AppDataProvider } from './context/AppDataContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import AuthPage from './pages/AuthPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import JobDetailsPage from './pages/JobDetailsPage'
import LandingPage from './pages/LandingPage'
import PublicJobsPage from './pages/PublicJobsPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import RoleSelectPage from './pages/RoleSelectPage'
import JobManagementPage from './pages/organiser/JobManagementPage'
import MyPostedJobsPage from './pages/organiser/MyPostedJobsPage'
import OrganiserApplicationsPage from './pages/organiser/OrganiserApplicationsPage'
import OrganiserOverview from './pages/organiser/OrganiserOverview'
import OrganiserPaymentsPage from './pages/organiser/OrganiserPaymentsPage'
import OrganiserProfilePage from './pages/organiser/OrganiserProfilePage'
import OrganiserReviewsPage from './pages/organiser/OrganiserReviewsPage'
import PostJobPage from './pages/organiser/PostJobPage'
import SelectedStudentsPage from './pages/organiser/SelectedStudentsPage'
import StudentActiveJobs from './pages/student/StudentActiveJobs'
import StudentApplications from './pages/student/StudentApplications'
import StudentEarnings from './pages/student/StudentEarnings'
import StudentJobHistory from './pages/student/StudentJobHistory'
import StudentOverview from './pages/student/StudentOverview'
import StudentProfile from './pages/student/StudentProfile'
import StudentSettings from './pages/student/StudentSettings'

const STUDENT_NAV_ITEMS = [
  { to: '/student/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/student/find-jobs', label: 'Find Jobs', icon: Search },
  { to: '/student/applications', label: 'My Applications', icon: ClipboardList },
  { to: '/student/active-jobs', label: 'My Active Jobs', icon: CalendarCheck },
  { to: '/student/earnings', label: 'Earnings', icon: Wallet },
  { to: '/student/history', label: 'Job History', icon: History },
  { to: '/student/messages', label: 'Messages', icon: MessageSquare },
  { to: '/student/profile', label: 'My Profile', icon: User },
  { to: '/student/settings', label: 'Settings', icon: Settings },
]

const ORGANISER_NAV_ITEMS = [
  { to: '/organiser/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/organiser/post-job', label: 'Post a Job', icon: PlusCircle },
  { to: '/organiser/jobs', label: 'My Posted Jobs', icon: Briefcase },
  { to: '/organiser/applications', label: 'Applications', icon: ClipboardList },
  { to: '/organiser/selected-students', label: 'Selected Students', icon: UserCheck },
  { to: '/organiser/messages', label: 'Messages', icon: MessageSquare },
  { to: '/organiser/job-management', label: 'Job Management', icon: CalendarClock },
  { to: '/organiser/payments', label: 'Payments', icon: Wallet },
  { to: '/organiser/reviews', label: 'Reviews', icon: Star },
  { to: '/organiser/profile', label: 'Organisation Profile', icon: Building2 },
  { to: '/organiser/settings', label: 'Settings', icon: Settings },
]

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <AppDataProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/jobs" element={<PublicJobsPage />} />
                <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/login" element={<Navigate to="/auth" replace />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/select-role" element={<RoleSelectPage />} />

                {/* Student Protected Dashboard */}
                <Route
                  path="/student"
                  element={
                    <ProtectedRoute allowedRole="student">
                      <DashboardLayout navItems={STUDENT_NAV_ITEMS} roleLabel="Student" />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/student/overview" replace />} />
                  <Route path="overview" element={<StudentOverview />} />
                  <Route path="find-jobs" element={<PublicJobsPage embedded />} />
                  <Route path="jobs/:jobId" element={<JobDetailsPage embedded />} />
                  <Route path="applications" element={<StudentApplications />} />
                  <Route path="active-jobs" element={<StudentActiveJobs />} />
                  <Route path="earnings" element={<StudentEarnings />} />
                  <Route path="history" element={<StudentJobHistory />} />
                  <Route path="messages" element={<MessagesWorkspace />} />
                  <Route path="profile" element={<StudentProfile />} />
                  <Route path="settings" element={<StudentSettings />} />
                </Route>

                {/* Organiser Protected Dashboard */}
                <Route
                  path="/organiser"
                  element={
                    <ProtectedRoute allowedRole="organiser">
                      <DashboardLayout navItems={ORGANISER_NAV_ITEMS} roleLabel="Organiser" />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/organiser/overview" replace />} />
                  <Route path="overview" element={<OrganiserOverview />} />
                  <Route path="post-job" element={<PostJobPage />} />
                  <Route path="edit-job/:jobId" element={<PostJobPage />} />
                  <Route path="jobs" element={<MyPostedJobsPage />} />
                  <Route path="applications" element={<OrganiserApplicationsPage />} />
                  <Route path="selected-students" element={<SelectedStudentsPage />} />
                  <Route path="messages" element={<MessagesWorkspace />} />
                  <Route path="job-management" element={<JobManagementPage />} />
                  <Route path="payments" element={<OrganiserPaymentsPage />} />
                  <Route path="reviews" element={<OrganiserReviewsPage />} />
                  <Route path="profile" element={<OrganiserProfilePage />} />
                  <Route path="settings" element={<StudentSettings />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AppDataProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  )
}
