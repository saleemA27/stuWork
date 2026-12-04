import { useState } from 'react'
import { Plus, Save, Send, X } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/common/Button'
import { useAppData } from '../../context/useAppData'
import { useToast } from '../../context/useToast'
import { CITIES, JOB_CATEGORIES, JOB_DURATIONS } from '../../utils/formatters'

export default function PostJobPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const { jobs, currentOrganiserProfile, createJob, updateJob } = useAppData()
  const { showToast } = useToast()

  const existingJob = jobId ? jobs.find((j) => j.id === jobId) : null
  const isEditing = Boolean(existingJob)

  const [form, setForm] = useState(() =>
    existingJob
      ? {
          title: existingJob.title || '',
          category: existingJob.category || JOB_CATEGORIES[0],
          organiserName: existingJob.organiserName || '',
          description: existingJob.description || '',
          location: existingJob.location || '',
          city: existingJob.city || 'Bengaluru',
          area: existingJob.area || '',
          mapLink: existingJob.mapLink || '',
          date: existingJob.date || '',
          duration: existingJob.duration || '1 Day',
          startTime: existingJob.startTime || '10:00',
          endTime: existingJob.endTime || '20:00',
          payment: String(existingJob.payment || ''),
          vacancies: String(existingJob.vacancies || '1'),
          skills: existingJob.skills || [],
          instructions: existingJob.instructions || '',
          contactInfo: existingJob.contactInfo || '',
        }
      : {
          title: '',
          category: JOB_CATEGORIES[0],
          organiserName: currentOrganiserProfile?.name || '',
          description: '',
          location: currentOrganiserProfile?.address || '',
          city: currentOrganiserProfile?.city || 'Bengaluru',
          area: currentOrganiserProfile?.area || '',
          mapLink: '',
          date: '2026-12-18',
          duration: '1 Day',
          startTime: '10:00',
          endTime: '20:00',
          payment: '',
          vacancies: '3',
          skills: [],
          instructions: '',
          contactInfo: currentOrganiserProfile?.phone || '',
        }
  )

  const [skillInput, setSkillInput] = useState('')
  const [errors, setErrors] = useState({})

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (!trimmed) return
    if (!form.skills.includes(trimmed)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }))
    }
    setSkillInput('')
  }

  const validate = () => {
    const next = {}
    if (!form.title.trim()) next.title = 'Job title is required.'
    if (!form.organiserName.trim()) next.organiserName = 'Organisation name is required.'
    if (!form.description.trim() || form.description.trim().length < 20)
      next.description = 'Please add a clear description (at least 20 characters).'
    if (!form.location.trim()) next.location = 'Exact job address/location is required.'
    if (!form.city.trim()) next.city = 'City is required.'
    if (!form.area.trim()) next.area = 'Area is required.'
    if (!form.date) next.date = 'Job date is required.'
    if (!form.startTime) next.startTime = 'Start time is required.'
    if (!form.endTime) next.endTime = 'End time is required.'
    if (!form.payment || Number(form.payment) <= 0)
      next.payment = 'Enter a valid payment amount in ₹.'
    if (!form.vacancies || Number(form.vacancies) < 1)
      next.vacancies = 'At least 1 student is required.'
    if (!form.instructions.trim()) next.instructions = 'Shift instructions are required.'
    if (!form.contactInfo.trim()) next.contactInfo = 'Contact information is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSave = async (isDraft = false) => {
    if (!isDraft && !validate()) {
      showToast({
        title: 'Please fix form errors',
        message: 'All required fields must be filled before publishing.',
        type: 'error',
      })
      return
    }
    if (isDraft && !form.title.trim()) {
      setErrors({ title: 'Enter at least a Job Title to save a draft.' })
      return
    }

    const payload = {
      ...form,
      payment: Number(form.payment) || 0,
      vacancies: Number(form.vacancies) || 1,
      skills: form.skills.length > 0 ? form.skills : ['Punctuality', 'Teamwork'],
    }

    try {
      if (isEditing) {
        await updateJob(existingJob.id, {
          ...payload,
          status: isDraft ? 'draft' : existingJob.status === 'draft' ? 'active' : existingJob.status,
        })
        showToast({
          title: 'Job updated',
          message: `"${payload.title}" has been updated.`,
          type: 'success',
        })
      } else {
        await createJob(payload, { isDraft })
        showToast({
          title: isDraft ? 'Draft saved' : 'Job published!',
          message: isDraft
            ? `"${payload.title}" saved to your drafts.`
            : `"${payload.title}" is now live in MongoDB for students in ${payload.city}.`,
          type: 'success',
        })
      }
      navigate('/organiser/jobs')
    } catch (err) {
      showToast({
        title: 'Could not save job',
        message: err.message || 'Please check your input and try again.',
        type: 'error',
      })
    }
  }

  const fieldClass =
    'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white'

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          {isEditing ? 'Edit Job Shift' : 'Post a Temporary Job'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Provide clear shift timings, location, and payout details so students can apply with
          confidence.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSave(false)
        }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6"
      >
        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              1. Job Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Hotel Service Assistant"
              className={fieldClass}
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              2. Job Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={fieldClass}
            >
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              3. Organisation / Business Name *
            </label>
            <input
              type="text"
              value={form.organiserName}
              onChange={(e) => setForm({ ...form, organiserName: e.target.value })}
              placeholder="e.g. Hotel Rome"
              className={fieldClass}
            />
            {errors.organiserName && (
              <p className="mt-1 text-xs text-rose-600">{errors.organiserName}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              4. Job Description *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe key responsibilities, environment, and what students will be doing during the shift..."
              className={fieldClass}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              5. Job Location (Exact Address) *
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Plot 42, ITPL Main Road, Whitefield, Bengaluru"
              className={fieldClass}
            />
            {errors.location && <p className="mt-1 text-xs text-rose-600">{errors.location}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">6. City *</label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={fieldClass}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">7. Area *</label>
            <input
              type="text"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              placeholder="e.g. Whitefield"
              className={fieldClass}
            />
            {errors.area && <p className="mt-1 text-xs text-rose-600">{errors.area}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              8. Google Maps Location Link (optional)
            </label>
            <input
              type="url"
              value={form.mapLink}
              onChange={(e) => setForm({ ...form, mapLink: e.target.value })}
              placeholder="https://maps.google.com/?q=Whitefield+Bengaluru"
              className={fieldClass}
            />
          </div>
        </div>

        {/* Schedule & Compensation */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              9. Job Date *
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={fieldClass}
            />
            {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              10. Job Duration *
            </label>
            <select
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className={fieldClass}
            >
              {JOB_DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              11. Starting Time *
            </label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className={fieldClass}
            />
            {errors.startTime && <p className="mt-1 text-xs text-rose-600">{errors.startTime}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              12. Ending Time *
            </label>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className={fieldClass}
            />
            {errors.endTime && <p className="mt-1 text-xs text-rose-600">{errors.endTime}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              13. Payment Amount (₹) *
            </label>
            <input
              type="number"
              min="100"
              step="50"
              value={form.payment}
              onChange={(e) => setForm({ ...form, payment: e.target.value })}
              placeholder="e.g. 900"
              className={fieldClass}
            />
            {errors.payment && <p className="mt-1 text-xs text-rose-600">{errors.payment}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              14. Students Required *
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={form.vacancies}
              onChange={(e) => setForm({ ...form, vacancies: e.target.value })}
              className={fieldClass}
            />
            {errors.vacancies && <p className="mt-1 text-xs text-rose-600">{errors.vacancies}</p>}
          </div>
        </div>

        {/* Skills, Instructions, Contact */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              15. Required Skills
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSkill()
                  }
                }}
                placeholder="Type a skill and press Add (e.g. Hospitality, English & Kannada)"
                className={fieldClass}
              />
              <Button variant="secondary" onClick={addSkill}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-medium text-blue-700"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        skills: p.skills.filter((s) => s !== skill),
                      }))
                    }
                    className="cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              16. Instructions for Students *
            </label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Dress code, reporting gate, meals/refreshments provided, documents to carry..."
              className={fieldClass}
            />
            {errors.instructions && (
              <p className="mt-1 text-xs text-rose-600">{errors.instructions}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              17. Contact Information (shared only with approved students) *
            </label>
            <input
              type="text"
              value={form.contactInfo}
              onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
              placeholder="e.g. +91 80 4123 7890 (Mr. Ramesh, Banquet Manager)"
              className={fieldClass}
            />
            {errors.contactInfo && (
              <p className="mt-1 text-xs text-rose-600">{errors.contactInfo}</p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <Button variant="secondary" onClick={() => handleSave(true)}>
            <Save className="h-4 w-4" />
            Save as Draft
          </Button>
          <Button type="submit" size="lg">
            <Send className="h-4 w-4" />
            {isEditing ? 'Update Job Listing' : 'Publish Job'}
          </Button>
        </div>
      </form>
    </div>
  )
}
