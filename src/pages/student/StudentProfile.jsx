import { useState } from 'react'
import { Plus, Save, X } from 'lucide-react'
import Button from '../../components/common/Button'
import RatingStars from '../../components/common/RatingStars'
import { useAppData } from '../../context/useAppData'
import { useToast } from '../../context/useToast'
import { CITIES, JOB_CATEGORIES, getInitials } from '../../utils/formatters'

export default function StudentProfile() {
  const { currentStudentProfile, updateStudentProfile } = useAppData()
  const { showToast } = useToast()

  const [form, setForm] = useState(() => ({
    name: currentStudentProfile?.name || '',
    avatar: currentStudentProfile?.avatar || '',
    college: currentStudentProfile?.college || '',
    course: currentStudentProfile?.course || '',
    phone: currentStudentProfile?.phone || '',
    city: currentStudentProfile?.city || 'Bengaluru',
    area: currentStudentProfile?.area || '',
    availability: currentStudentProfile?.availability || '',
    experience: currentStudentProfile?.experience || '',
    skills: currentStudentProfile?.skills || [],
    preferredCategories: currentStudentProfile?.preferredCategories || [],
  }))
  const [skillInput, setSkillInput] = useState('')
  const [errors, setErrors] = useState({})

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (!trimmed) return
    if (form.skills.includes(trimmed)) {
      setSkillInput('')
      return
    }
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }))
    setSkillInput('')
  }

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }))
  }

  const toggleCategory = (cat) => {
    setForm((prev) => {
      const exists = prev.preferredCategories.includes(cat)
      return {
        ...prev,
        preferredCategories: exists
          ? prev.preferredCategories.filter((c) => c !== cat)
          : [...prev.preferredCategories, cat],
      }
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Full name is required.'
    if (!form.college.trim()) nextErrors.college = 'College name is required.'
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.'
    if (!form.area.trim()) nextErrors.area = 'Area / locality is required.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showToast({
        title: 'Missing fields',
        message: 'Please fill in all required profile fields.',
        type: 'error',
      })
      return
    }

    setErrors({})
    updateStudentProfile(form)
    showToast({
      title: 'Profile updated',
      message: 'Your student profile has been saved.',
      type: 'success',
    })
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {form.avatar ? (
            <img
              src={form.avatar}
              alt={form.name}
              className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">
              {getInitials(form.name)}
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold text-slate-900">{form.name || 'Student Profile'}</h2>
            <p className="text-xs text-slate-500">
              {form.college || 'Add your college'} • {form.area || 'Bengaluru'}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <RatingStars rating={currentStudentProfile?.rating || 5} />
              <span className="text-xs font-semibold text-slate-700">
                {currentStudentProfile?.rating || 5.0}
              </span>
              <span className="text-xs text-slate-400">
                • {currentStudentProfile?.completedShifts || 0} completed shifts
              </span>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          Personal & Academic Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Profile Photo URL (optional)
            </label>
            <input
              type="url"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College Name *
            </label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              placeholder="e.g. RV College of Engineering, Bengaluru"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.college && <p className="mt-1 text-xs text-rose-600">{errors.college}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course & Year
            </label>
            <input
              type="text"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              placeholder="e.g. B.E. Computer Science (3rd Year)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98450 00000"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:border-blue-500 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area *</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Koramangala"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
              {errors.area && <p className="mt-1 text-xs text-rose-600">{errors.area}</p>}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Skills</label>
          <div className="flex gap-2 mb-2.5">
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
              placeholder="Add a skill (e.g. Hospitality, POS Billing)..."
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <Button variant="secondary" size="sm" onClick={addSkill}>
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
                  onClick={() => removeSkill(skill)}
                  className="text-blue-500 hover:text-blue-800 cursor-pointer"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Preferred Job Categories
          </label>
          <div className="flex flex-wrap gap-2">
            {JOB_CATEGORIES.map((cat) => {
              const active = form.preferredCategories.includes(cat)
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
          <input
            type="text"
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            placeholder="e.g. Weekends, Fridays & Public Holidays"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Previous Job Experience
          </label>
          <textarea
            rows={3}
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            placeholder="Briefly describe your past part-time shifts, college fest duties, or customer service roles..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" />
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  )
}
