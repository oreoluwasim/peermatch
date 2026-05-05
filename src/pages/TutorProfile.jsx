import { useState, useEffect } from 'react'
import TutorSidebar from '../components/TutorSidebar'
import { useAuth } from '../services/authContext'
import { getTutorDashboard, getTutorFullProfile, editTutorProfile } from '../services/api'

const SESSION_FORMATS = ['Online', 'In-person', 'Hybrid']
const YEARS = ['100', '200', '300', '400', '500']
const EXPERTISE_OPTIONS = [
  'Introduction to Programming', 'Data Structures', 'Algorithms',
  'Object-Oriented Programming', 'Database Systems', 'Operating Systems',
  'Computer Networks', 'Linear Algebra', 'Calculus', 'Statistics',
  'Discrete Mathematics', 'Software Engineering', 'Web Development',
  'Artificial Intelligence', 'Python', 'Java', 'C++'
]

export default function TutorProfile() {
  const { user, login } = useAuth()
  const [stats, setStats] = useState(null)
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    getTutorDashboard()
      .then(data => setStats(data.stats))
      .catch(() => {})
    getTutorFullProfile()
      .then(data => {
        setProfile(data)
        setForm(data)
      })
      .catch(() => {})
  }, [])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleEdit = () => setIsEditing(true)

  const handleCancel = () => {
    setForm(profile)
    setIsEditing(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await editTutorProfile({
        first_name: form.firstName,
        last_name: form.lastName,
        department: form.department,
        year: form.year,
        session_format: form.sessionFormat,
        availability: form.availability,
        expertise: form.expertise
      })
      if (res.message === 'Profile updated') {
        setProfile(res.user)
        setForm(res.user)
        const token = localStorage.getItem('token')
        login({
          ...user,
          firstName: res.user.firstName,
          lastName: res.user.lastName
        }, token)
        setIsEditing(false)
        showToast('Profile updated successfully')
      } else {
        showToast('Something went wrong', 'error')
      }
    } catch {
      showToast('Failed to save changes', 'error')
    } finally {
      setSaving(false)
    }
  }

  const updateField = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const toggleArrayItem = (key, item) => {
    setForm(f => ({
      ...f,
      [key]: f[key].includes(item)
        ? f[key].filter(x => x !== item)
        : [...f[key], item]
    }))
  }

  const fullName = profile
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
  const initials = `${(profile?.firstName || user?.firstName || '')[0] || ''}${(profile?.lastName || user?.lastName || '')[0] || ''}`.toUpperCase()

  if (!form) return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-400">Loading profile...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg transition-all ${
            toast.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900 mb-1">My profile</h1>
            <p className="text-sm text-gray-500">Your public tutor profile visible to learners</p>
          </div>
          {!isEditing ? (
            <button onClick={handleEdit}
              className="px-4 py-2 text-sm font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors">
              Edit profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-60 rounded-lg transition-colors">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          )}
        </div>

        {/* Avatar & name */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 mb-4 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center text-xl font-medium text-teal-800">
            {initials}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="flex gap-2 mb-1">
                <input value={form.firstName}
                  onChange={e => updateField('firstName', e.target.value)}
                  placeholder="First name"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300" />
                <input value={form.lastName}
                  onChange={e => updateField('lastName', e.target.value)}
                  placeholder="Last name"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300" />
              </div>
            ) : (
              <p className="text-lg font-medium text-gray-900">{fullName}</p>
            )}
            <p className="text-sm text-gray-500">{form.email}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
              form.isVerifiedTutor
                ? 'bg-teal-50 text-teal-700'
                : 'bg-amber-50 text-amber-700'
            }`}>
              {form.isVerifiedTutor ? 'Verified tutor' : 'Pending verification'}
            </span>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              [stats.sessionsCompleted, 'Sessions completed'],
              [stats.rating, 'Average rating'],
              [`${stats.acceptanceRate}%`, 'Acceptance rate']
            ].map(([v, l]) => (
              <div key={l} className="bg-white border border-gray-100 rounded-xl p-4 text-center">
                <p className="text-2xl font-medium text-gray-900">{v}</p>
                <p className="text-xs text-gray-500 mt-1">{l}</p>
              </div>
            ))}
          </div>
        )}

        {/* Academic details */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-4">Profile details</p>
          <div className="space-y-3">

            {/* Department */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Department</span>
              {isEditing ? (
                <input value={form.department}
                  onChange={e => updateField('department', e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300 ml-4" />
              ) : (
                <span className="text-sm text-gray-900">{form.department || '—'}</span>
              )}
            </div>

            {/* Year */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Year</span>
              {isEditing ? (
                <select value={form.year}
                  onChange={e => updateField('year', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300 ml-4 bg-white">
                  <option value="">Select year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y} Level</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">
                  {form.year ? `${form.year} Level` : '—'}
                </span>
              )}
            </div>

            {/* Session format */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Session format</span>
              {isEditing ? (
                <select value={form.sessionFormat}
                  onChange={e => updateField('sessionFormat', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300 ml-4 bg-white">
                  <option value="">Select format</option>
                  {SESSION_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">{form.sessionFormat || '—'}</span>
              )}
            </div>

            {/* Verification status — read only */}
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-500 w-32">Verification</span>
              <span className={`text-sm ${form.isVerifiedTutor ? 'text-teal-700' : 'text-amber-600'}`}>
                {form.isVerifiedTutor ? 'Verified' : 'Pending'}
              </span>
            </div>

          </div>
        </div>

        {/* Expertise */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-3">Courses I can tutor</p>
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_OPTIONS.map(item => (
                <button key={item} onClick={() => toggleArrayItem('expertise', item)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    form.expertise.includes(item)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'
                  }`}>
                  {item}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.expertise.length > 0
                ? form.expertise.map(item => (
                    <span key={item}
                      className="text-xs px-2 py-1 bg-teal-50 text-teal-700 rounded-full">
                      {item}
                    </span>
                  ))
                : <span className="text-sm text-gray-400">No expertise listed yet</span>
              }
            </div>
          )}
        </div>

        {/* Availability */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-3">Availability</p>
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {['Mon AM','Mon PM','Tue AM','Tue PM','Wed AM','Wed PM',
                'Thu AM','Thu PM','Fri AM','Fri PM','Sat AM','Sat PM'].map(slot => (
                <button key={slot} onClick={() => toggleArrayItem('availability', slot)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    form.availability.includes(slot)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'
                  }`}>
                  {slot}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.availability.length > 0
                ? form.availability.map(s => (
                    <span key={s}
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                      {s}
                    </span>
                  ))
                : <span className="text-sm text-gray-400">No availability set</span>
              }
            </div>
          )}
        </div>

      </main>
    </div>
  )
}