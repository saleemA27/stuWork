import { useState } from 'react'
import { BadgeCheck, Save, ShieldAlert } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import { useAppData } from '../../context/useAppData'
import { useToast } from '../../context/useToast'
import { CITIES, getInitials } from '../../utils/formatters'

export default function OrganiserProfilePage() {
  const { currentOrganiserProfile, updateOrganiserProfile } = useAppData()
  const { showToast } = useToast()

  const [form, setForm] = useState(() => ({
    name: currentOrganiserProfile?.name || '',
    logo: currentOrganiserProfile?.logo || '',
    category: currentOrganiserProfile?.category || '',
    description: currentOrganiserProfile?.description || '',
    address: currentOrganiserProfile?.address || '',
    city: currentOrganiserProfile?.city || 'Bengaluru',
    area: currentOrganiserProfile?.area || '',
    phone: currentOrganiserProfile?.phone || '',
    email: currentOrganiserProfile?.email || '',
    verified: Boolean(currentOrganiserProfile?.verified),
  }))
  const [errors, setErrors] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Organisation name is required.'
    if (!form.address.trim()) nextErrors.address = 'Address is required.'
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.'
    if (!form.email.trim()) nextErrors.email = 'Business email is required.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showToast({
        title: 'Missing fields',
        message: 'Please fill in all required organisation details.',
        type: 'error',
      })
      return
    }

    setErrors({})
    updateOrganiserProfile(form)
    showToast({
      title: 'Organisation profile saved',
      message: 'Your business details have been updated.',
      type: 'success',
    })
  }

  const handleToggleVerificationDemo = () => {
    if (!form.name.trim() || !form.address.trim() || !form.phone.trim()) {
      showToast({
        title: 'Complete profile first',
        message: 'Fill in your business name, address, and phone before requesting verification.',
        type: 'error',
      })
      return
    }
    const nextVerified = true
    setForm((prev) => ({ ...prev, verified: nextVerified }))
    updateOrganiserProfile({ ...form, verified: nextVerified })
    showToast({
      title: 'Verification simulated (Demo)',
      message: 'Organisation marked Verified in local demo mode.',
      type: 'success',
    })
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {form.logo ? (
            <img
              src={form.logo}
              alt={form.name}
              className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-xl font-bold text-white">
              {getInitials(form.name)}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {form.name || 'Organisation Profile'}
              </h2>
              {form.verified ? (
                <Badge variant="green">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="amber">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Unverified
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {form.category || 'Business'} • {form.city}
            </p>
          </div>
        </div>

        {!form.verified && (
          <Button variant="outlineBlue" size="sm" onClick={handleToggleVerificationDemo}>
            <BadgeCheck className="h-4 w-4" />
            Complete Verification (Demo)
          </Button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          Organisation Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Organisation Name *
            </label>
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
              Logo URL (optional)
            </label>
            <input
              type="url"
              value={form.logo}
              onChange={(e) => setForm({ ...form, logo: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business Category
            </label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. Hospitality & Events"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business Email *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Whitefield"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Street Address *
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Tell students about your venue, events, or store..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" />
            Save Organisation Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
