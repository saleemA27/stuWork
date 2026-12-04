import { useState } from 'react'
import { Database, RotateCcw, ShieldCheck } from 'lucide-react'
import Button from '../../components/common/Button'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'

export default function StudentSettings() {
  const { user } = useAuth()
  const { resetDemoData } = useAppData()
  const { showToast } = useToast()

  const [prefs, setPrefs] = useState({
    jobAlerts: true,
    approvalEmails: true,
    chatAlerts: true,
  })

  const handleReset = () => {
    resetDemoData()
    showToast({
      title: 'Sample job data restored',
      message: 'Sample jobs, applications, and messages were reset to defaults.',
      type: 'info',
    })
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Account & Role</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Signed-in Email</p>
            <p className="font-semibold text-slate-900 mt-0.5">{user?.email}</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
            <p className="text-xs text-slate-500">Account Type</p>
            <p className="font-semibold text-blue-700 capitalize mt-0.5">{user?.role}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Notification Preferences</h2>
        <div className="space-y-3">
          {[
            {
              key: 'jobAlerts',
              title: 'Nearby shift alerts',
              desc: 'Get notified when new jobs match your city and preferred categories.',
            },
            {
              key: 'approvalEmails',
              title: 'Application status updates',
              desc: 'Instant alerts when an organiser approves or reviews your application.',
            },
            {
              key: 'chatAlerts',
              title: 'Organiser message alerts',
              desc: 'Show unread message indicators in your dashboard.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3.5 cursor-pointer hover:bg-slate-50"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => {
                  setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  showToast({
                    title: 'Preference saved',
                    message: `${item.title} updated.`,
                    type: 'success',
                  })
                }}
                className="h-4 w-4 accent-blue-600 rounded cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">Backend & Authentication Status</h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-slate-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Authentication: MongoDB Atlas + JWT Active
          </p>
          <p>
            Your account, role, and session are verified against the MongoDB Atlas{' '}
            <code>stuwork</code> database. Sample job listings remain locally stored until job
            APIs are wired in Phase 3.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" />
          Reset Sample Job Data
        </Button>
      </div>
    </div>
  )
}
