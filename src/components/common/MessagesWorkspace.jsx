import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageSquare, Send, ShieldCheck } from 'lucide-react'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { formatDate, formatTimestamp, getInitials } from '../../utils/formatters'
import Badge from './Badge'
import Button from './Button'
import EmptyState from './EmptyState'

export default function MessagesWorkspace() {
  const { user, isSupabaseConfigured } = useAuth()
  const {
    applications,
    jobs,
    messages,
    studentProfiles,
    organiserProfiles,
    sendMessage,
    markThreadRead,
  } = useAppData()

  const [selectedThreadKey, setSelectedThreadKey] = useState(null)
  const [draftText, setDraftText] = useState('')
  const bottomRef = useRef(null)

  // Approved or Completed applications unlock 1-to-1 messaging
  const threads = useMemo(() => {
    if (!user) return []
    const relevantApps = applications.filter((app) => {
      const eligible = app.status === 'Approved' || app.status === 'Completed'
      if (!eligible) return false
      return user.role === 'student'
        ? app.studentId === user.profileId
        : app.organiserId === user.profileId
    })

    return relevantApps
      .map((app) => {
        const job = jobs.find((j) => j.id === app.jobId)
        const student = studentProfiles[app.studentId]
        const organiser = organiserProfiles[app.organiserId]
        const key = `${app.jobId}__${app.studentId}`
        const threadMsgs = messages.filter(
          (m) => m.jobId === app.jobId && m.studentId === app.studentId
        )
        const lastMsg = threadMsgs[threadMsgs.length - 1]
        const unreadCount = threadMsgs.filter((m) =>
          user.role === 'student' ? !m.readByStudent : !m.readByOrganiser
        ).length

        return {
          key,
          app,
          job,
          student,
          organiser,
          peerName:
            user.role === 'student'
              ? organiser?.name || job?.organiserName || 'Organiser'
              : student?.name || 'Student',
          peerSubtitle:
            user.role === 'student'
              ? job?.title || 'Shift'
              : `${job?.title || 'Shift'} • ${student?.college || ''}`,
          messages: threadMsgs,
          lastMsg,
          unreadCount,
        }
      })
      .sort((a, b) => {
        const tA = a.lastMsg?.timestamp || a.app.updatedAt
        const tB = b.lastMsg?.timestamp || b.app.updatedAt
        return new Date(tB) - new Date(tA)
      })
  }, [applications, jobs, messages, studentProfiles, organiserProfiles, user])

  const activeThread =
    threads.find((t) => t.key === selectedThreadKey) || threads[0] || null

  useEffect(() => {
    if (!activeThread || !user) return
    if (activeThread.unreadCount > 0) {
      markThreadRead(activeThread.app.jobId, activeThread.app.studentId, user.role)
    }
  }, [activeThread, user, markThreadRead])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeThread?.messages.length])

  const handleSend = (e) => {
    e.preventDefault()
    if (!draftText.trim() || !activeThread) return
    sendMessage({
      jobId: activeThread.app.jobId,
      studentId: activeThread.app.studentId,
      organiserId: activeThread.app.organiserId,
      text: draftText,
    })
    setDraftText('')
  }

  if (threads.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No active job conversations yet"
        description={
          user?.role === 'student'
            ? 'Internal messaging unlocks automatically once an organiser approves your job application.'
            : 'Once you approve a student application for one of your jobs, your 1-to-1 chat thread appears here.'
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      {!isSupabaseConfigured && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
          <span>
            Messaging runs locally in demo mode across browser tabs/views and is structured for{' '}
            <strong>Supabase Realtime</strong> subscriptions in production.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden min-h-[540px]">
        {/* Conversations List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 flex flex-col">
          <div className="p-4 border-b border-slate-200/80 bg-white">
            <h2 className="text-sm font-bold text-slate-900">Approved Shift Threads</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {threads.length} active conversation{threads.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto max-h-64 lg:max-h-[480px]">
            {threads.map((thread) => {
              const isSelected = activeThread?.key === thread.key
              return (
                <button
                  key={thread.key}
                  type="button"
                  onClick={() => setSelectedThreadKey(thread.key)}
                  className={`w-full text-left p-4 transition-colors flex items-start gap-3 cursor-pointer ${
                    isSelected ? 'bg-blue-50/70 border-l-2 border-l-blue-600' : 'hover:bg-white'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {getInitials(thread.peerName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {thread.peerName}
                      </p>
                      {thread.unreadCount > 0 && (
                        <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-blue-700 font-medium">
                      {thread.job?.title}
                    </p>
                    <p className="truncate text-xs text-slate-500 mt-0.5">
                      {thread.lastMsg?.text || 'Start coordinating shift details...'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Chat Panel */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-white">
          {activeThread && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {activeThread.peerName}
                    </h3>
                    <Badge status={activeThread.app.status}>{activeThread.app.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {activeThread.peerSubtitle} • {formatDate(activeThread.job?.date)}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC] max-h-[380px]">
                {activeThread.messages.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-500">
                    No messages yet. Say hello and confirm arrival instructions!
                  </div>
                ) : (
                  activeThread.messages.map((msg) => {
                    const isMine = msg.senderRole === user?.role
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                            isMine
                              ? 'bg-blue-600 text-white rounded-br-sm'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          <p className="leading-relaxed">{msg.text}</p>
                        </div>
                        <span className="mt-1 text-[10px] text-slate-400 px-1">
                          {msg.senderName} • {formatTimestamp(msg.timestamp)}
                        </span>
                      </div>
                    )
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="border-t border-slate-200 p-3.5 bg-white flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write a message about shift timings, dress code, or location..."
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <Button type="submit" disabled={!draftText.trim()}>
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
