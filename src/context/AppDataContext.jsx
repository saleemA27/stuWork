import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  applyToJobApi,
  createJobApi,
  decideApplicationApi,
  deleteJobApi,
  getOrganiserPaymentsApi,
  getStudentEarningsApi,
  listOrganiserApplicationsApi,
  listOrganiserJobsApi,
  listPublicJobsApi,
  listStudentApplicationsApi,
  updateAttendanceApi,
  updateJobApi,
  updateJobStatusApi,
  updateOrganiserPaymentStatusApi,
  withdrawApplicationApi,
} from '../services/jobsApi'
import { AppDataContext } from './contextStore'
import { useAuth } from './useAuth'

const EMPTY_EARNINGS = {
  totalEarnings: 0,
  currentMonthEarnings: 0,
  completedJobsCount: 0,
  pendingPaymentsTotal: 0,
  pendingCount: 0,
  monthlyChart: [],
  history: [],
}

function buildDefaultStudentProfile(user) {
  const p = user.profile || {}
  return {
    id: user.profileId,
    name: user.fullName || user.name || 'Student',
    email: user.email,
    avatar: p.avatar || '',
    college: p.college || '',
    course: p.course || '',
    skills:
      Array.isArray(p.skills) && p.skills.length > 0
        ? p.skills
        : ['Communication', 'Punctuality'],
    phone: user.phone || '',
    city: p.city || 'Bengaluru',
    area: p.area || '',
    preferredCategories: ['Event Staffing', 'Hotel & Restaurant'],
    availability: p.availability || 'Weekends',
    experience: p.experience || '',
    rating: 5.0,
    completedShifts: 0,
  }
}

function buildDefaultOrganiserProfile(user) {
  const p = user.profile || {}
  return {
    id: user.profileId,
    name: p.organisationName || user.name || 'Organisation',
    logo: p.logo || '',
    category: p.category || 'Events & Hospitality',
    description: p.description || '',
    address: p.address || '',
    city: p.city || 'Bengaluru',
    area: p.area || '',
    phone: user.phone || '',
    email: user.email,
    verified: Boolean(p.verified),
    rating: 5.0,
    totalHires: 0,
  }
}

export function AppDataProvider({ children }) {
  const { user, token, updateAuthProfile } = useAuth()

  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [studentEarnings, setStudentEarnings] = useState(EMPTY_EARNINGS)
  const [payments, setPayments] = useState([])
  const [messages, setMessages] = useState([])
  const [notifications, setNotifications] = useState([])
  const [reviews, setReviews] = useState([])
  const [studentProfileOverrides, setStudentProfileOverrides] = useState({})
  const [organiserProfileOverrides, setOrganiserProfileOverrides] = useState({})

  const refreshData = useCallback(async () => {
    try {
      const publicRes = await listPublicJobsApi()
      const publicJobs = publicRes?.jobs || []

      if (!token || !user) {
        setJobs(publicJobs)
        setApplications([])
        setStudentEarnings(EMPTY_EARNINGS)
        setPayments([])
        return
      }

      if (user.role === 'student') {
        const [appsRes, earnRes] = await Promise.all([
          listStudentApplicationsApi(token).catch(() => ({ applications: [] })),
          getStudentEarningsApi(token).catch(() => EMPTY_EARNINGS),
        ])
        const myApps = appsRes?.applications || []
        // Merge any jobs referenced by student's applications (e.g., completed/closed) with active public jobs
        const jobMap = new Map(publicJobs.map((j) => [j.id, j]))
        for (const a of myApps) {
          if (a.job && !jobMap.has(a.job.id)) {
            jobMap.set(a.job.id, a.job)
          }
        }
        setJobs(Array.from(jobMap.values()))
        setApplications(myApps)
        setStudentEarnings({
          totalEarnings: earnRes?.totalEarnings || 0,
          currentMonthEarnings: earnRes?.currentMonthEarnings || 0,
          completedJobsCount: earnRes?.completedJobsCount || 0,
          pendingPaymentsTotal: earnRes?.pendingPaymentsTotal || 0,
          pendingCount: earnRes?.pendingCount || 0,
          monthlyChart: earnRes?.monthlyChart || [],
          history: earnRes?.history || [],
        })
        setPayments(earnRes?.history || [])
      } else if (user.role === 'organiser') {
        const [orgJobsRes, orgAppsRes, orgPayRes] = await Promise.all([
          listOrganiserJobsApi(token).catch(() => ({ jobs: [] })),
          listOrganiserApplicationsApi(token).catch(() => ({ applications: [] })),
          getOrganiserPaymentsApi(token).catch(() => ({ payments: [] })),
        ])
        const myJobs = orgJobsRes?.jobs || []
        const jobMap = new Map(publicJobs.map((j) => [j.id, j]))
        for (const j of myJobs) {
          jobMap.set(j.id, j)
        }
        setJobs(Array.from(jobMap.values()))
        setApplications(orgAppsRes?.applications || [])
        setPayments(orgPayRes?.payments || [])
      }
    } catch {
      // Keep current state if transient network error
    }
  }, [token, user])

  useEffect(() => {
    const id = setTimeout(() => {
      refreshData()
    }, 0)
    return () => clearTimeout(id)
  }, [refreshData])

  const studentProfiles = useMemo(() => {
    const map = { ...studentProfileOverrides }
    for (const app of applications) {
      if (app.student && app.student.id) {
        map[app.student.id] = {
          ...(map[app.student.id] || {}),
          ...app.student,
        }
      }
    }
    if (user?.role === 'student' && user.profileId) {
      map[user.profileId] = {
        ...buildDefaultStudentProfile(user),
        ...(map[user.profileId] || {}),
        completedShifts: studentEarnings.completedJobsCount || 0,
      }
    }
    return map
  }, [studentProfileOverrides, applications, user, studentEarnings.completedJobsCount])

  const organiserProfiles = useMemo(() => {
    const map = { ...organiserProfileOverrides }
    if (user?.role === 'organiser' && user.profileId) {
      map[user.profileId] = {
        ...buildDefaultOrganiserProfile(user),
        ...(map[user.profileId] || {}),
      }
    }
    return map
  }, [organiserProfileOverrides, user])

  const currentStudentProfile =
    user?.role === 'student' ? studentProfiles[user.profileId] || null : null

  const currentOrganiserProfile =
    user?.role === 'organiser' ? organiserProfiles[user.profileId] || null : null

  const createJob = useCallback(
    async (jobInput, { isDraft = false } = {}) => {
      if (!token || user?.role !== 'organiser') return null
      const res = await createJobApi(token, { ...jobInput, isDraft })
      await refreshData()
      return res.job
    },
    [token, user, refreshData]
  )

  const updateJob = useCallback(
    async (jobId, updates) => {
      if (!token) return null
      const res = await updateJobApi(token, jobId, updates)
      await refreshData()
      return res.job
    },
    [token, refreshData]
  )

  const deleteJob = useCallback(
    async (jobId) => {
      if (!token) return
      await deleteJobApi(token, jobId)
      await refreshData()
    },
    [token, refreshData]
  )

  const updateJobStatus = useCallback(
    async (jobId, nextStatus) => {
      if (!token) return
      await updateJobStatusApi(token, jobId, nextStatus)
      await refreshData()
    },
    [token, refreshData]
  )

  const applyForJob = useCallback(
    async (jobId, note = '') => {
      if (!token || user?.role !== 'student') {
        return { error: 'Only students can apply.' }
      }
      try {
        const res = await applyToJobApi(token, jobId, note)
        await refreshData()
        return { application: res.application }
      } catch (err) {
        return { error: err.message || 'Could not submit application.' }
      }
    },
    [token, user, refreshData]
  )

  const withdrawApplication = useCallback(
    async (applicationId) => {
      if (!token) return
      await withdrawApplicationApi(token, applicationId)
      await refreshData()
    },
    [token, refreshData]
  )

  const decideApplication = useCallback(
    async (applicationId, decision) => {
      if (!token) return
      await decideApplicationApi(token, applicationId, decision)
      await refreshData()
    },
    [token, refreshData]
  )

  const updateAttendanceStatus = useCallback(
    async (applicationId, attendanceStatus) => {
      if (!token) return
      await updateAttendanceApi(token, applicationId, attendanceStatus)
      await refreshData()
    },
    [token, refreshData]
  )

  const sendMessage = useCallback(
    ({ jobId, studentId, organiserId, text }) => {
      if (!user || !text.trim()) return null
      const senderProfile =
        user.role === 'student'
          ? studentProfiles[user.profileId]
          : organiserProfiles[user.profileId]
      const newMsg = {
        id: `msg-${Date.now()}`,
        jobId,
        studentId,
        organiserId,
        senderRole: user.role,
        senderName: senderProfile?.name || user.name,
        text: text.trim(),
        timestamp: new Date().toISOString(),
        readByStudent: user.role === 'student',
        readByOrganiser: user.role === 'organiser',
      }
      setMessages((prev) => [...prev, newMsg])
      return newMsg
    },
    [user, studentProfiles, organiserProfiles]
  )

  const markThreadRead = useCallback((jobId, studentId, readerRole) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.jobId === jobId && m.studentId === studentId
          ? readerRole === 'student'
            ? { ...m, readByStudent: true }
            : { ...m, readByOrganiser: true }
          : m
      )
    )
  }, [])

  const updatePaymentStatus = useCallback(
    async (paymentId, status) => {
      if (!token) return null
      const res = await updateOrganiserPaymentStatusApi(token, paymentId, status)
      await refreshData()
      return res.payment
    },
    [token, refreshData]
  )

  const markPaymentPaid = useCallback(
    (paymentId) => updatePaymentStatus(paymentId, 'Paid'),
    [updatePaymentStatus]
  )

  const submitReview = useCallback(
    ({ jobId, jobTitle, targetRole, targetId, targetName, rating, comment }) => {
      if (!user) return null
      const newReview = {
        id: `rev-${Date.now()}`,
        jobId,
        jobTitle,
        reviewerRole: user.role,
        reviewerId: user.profileId,
        reviewerName: user.name,
        targetRole,
        targetId,
        targetName,
        rating: Number(rating),
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      }
      setReviews((prev) => [newReview, ...prev])
      return newReview
    },
    [user]
  )

  const updateStudentProfile = useCallback(
    async (updates) => {
      if (!user || user.role !== 'student') return
      setStudentProfileOverrides((prev) => ({
        ...prev,
        [user.profileId]: {
          ...(prev[user.profileId] || {}),
          ...updates,
        },
      }))
      await updateAuthProfile?.({
        fullName: updates.name,
        phone: updates.phone,
        profile: {
          college: updates.college,
          course: updates.course,
          city: updates.city,
          area: updates.area,
          skills: updates.skills,
          availability: updates.availability,
          experience: updates.experience,
          avatar: updates.avatar,
        },
      }).catch(() => {})
    },
    [user, updateAuthProfile]
  )

  const updateOrganiserProfile = useCallback(
    async (updates) => {
      if (!user || user.role !== 'organiser') return
      setOrganiserProfileOverrides((prev) => ({
        ...prev,
        [user.profileId]: {
          ...(prev[user.profileId] || {}),
          ...updates,
        },
      }))
      await updateAuthProfile?.({
        phone: updates.phone,
        profile: {
          organisationName: updates.name,
          category: updates.category,
          description: updates.description,
          address: updates.address,
          city: updates.city,
          area: updates.area,
          logo: updates.logo,
        },
      }).catch(() => {})
    },
    [user, updateAuthProfile]
  )

  const markNotificationRead = useCallback((notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    )
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const resetDemoData = useCallback(() => {
    refreshData()
  }, [refreshData])

  return (
    <AppDataContext.Provider
      value={{
        jobs,
        applications,
        studentEarnings,
        payments,
        messages,
        notifications,
        reviews,
        studentProfiles,
        organiserProfiles,
        currentStudentProfile,
        currentOrganiserProfile,
        myNotifications: notifications,
        refreshData,
        createJob,
        updateJob,
        deleteJob,
        updateJobStatus,
        applyForJob,
        withdrawApplication,
        decideApplication,
        updateAttendanceStatus,
        sendMessage,
        markThreadRead,
        updatePaymentStatus,
        markPaymentPaid,
        submitReview,
        updateStudentProfile,
        updateOrganiserProfile,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  )
}
