import { useAuth } from '../services/authContext'
import { useEffect, useState } from 'react'
import { getDashboard, getFullProfile, editLearnerProfile } from '../services/api'
import Sidebar from '../components/Sidebar'

const LEARNING_STYLES = ['Visual', 'Auditory', 'Reading/Writing', 'Kinesthetic']
const STUDY_PACES = ['Slow', 'Moderate', 'Fast']
const SESSION_FORMATS = ['Online', 'In-person', 'Hybrid']
const YEARS = ['100', '200', '300', '400', '500']

export default function LearnerProfile() {
  const { user, login } = useAuth()
  const [stats, setStats] = useState(null)
  const [profile, setProfile] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    getDashboard().then(data => setStats(data.stats)).catch(() => {})
    getFullProfile().then(data => {
      setProfile(data)
      setForm(data)
    }).catch(() => {})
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
      const res = await editLearnerProfile({
        first_name: form.firstName,
        last_name: form.lastName,
        department: form.department,
        year: form.year,
        gpa: form.gpa ? parseFloat(form.gpa) : null,
        learning_style: form.learningStyle,
        study_pace: form.studyPace,
        session_format: form.sessionFormat,
        availability: form.availability,
        courses: form.courses
      })
      if (res.message === 'Profile updated') {
        setProfile(res.user)
        setForm(res.user)
        // Update authContext so sidebar name refreshes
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
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-400">Loading profile...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 max-w-2xl">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg transition-all ${
            toast.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900 mb-1">My profile</h1>
            <p className="text-sm text-gray-500">Your learner profile and academic information</p>
          </div>
          {!isEditing ? (
            <button onClick={handleEdit}
              className="px-4 py-2 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
              Edit profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-60 rounded-lg transition-colors">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          )}
        </div>

        {/* Avatar & name */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 mb-4 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center text-xl font-medium text-purple-800">
            {initials}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="flex gap-2 mb-1">
                <input value={form.firstName} onChange={e => updateField('firstName', e.target.value)}
                  placeholder="First name"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
                <input value={form.lastName} onChange={e => updateField('lastName', e.target.value)}
                  placeholder="Last name"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300" />
              </div>
            ) : (
              <p className="text-lg font-medium text-gray-900">{fullName}</p>
            )}
            <p className="text-sm text-gray-500">{form.email}</p>
            <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block bg-purple-50 text-purple-700">Learner</span>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              [stats.activeMatches, 'Active matches'],
              [stats.sessionsCompleted, 'Sessions completed'],
              [stats.avgScore ? `${stats.avgScore}%` : '—', 'Avg match score']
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
          <p className="text-sm font-medium text-gray-900 mb-4">Academic details</p>
          <div className="space-y-3">

            {/* Department */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Department</span>
              {isEditing ? (
                <input value={form.department} onChange={e => updateField('department', e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4" />
              ) : (
                <span className="text-sm text-gray-900">{form.department || '—'}</span>
              )}
            </div>

            {/* Year */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Year</span>
              {isEditing ? (
                <select value={form.year} onChange={e => updateField('year', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4 bg-white">
                  <option value="">Select year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y} Level</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">{form.year ? `${form.year} Level` : '—'}</span>
              )}
            </div>

            {/* GPA */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">GPA</span>
              {isEditing ? (
                <input type="number" step="0.01" min="0" max="5" value={form.gpa}
                  onChange={e => updateField('gpa', e.target.value)}
                  placeholder="e.g. 3.75"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4" />
              ) : (
                <span className="text-sm text-gray-900">{form.gpa || '—'}</span>
              )}
            </div>

            {/* Learning Style */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Learning style</span>
              {isEditing ? (
                <select value={form.learningStyle} onChange={e => updateField('learningStyle', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4 bg-white">
                  <option value="">Select style</option>
                  {LEARNING_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">{form.learningStyle || '—'}</span>
              )}
            </div>

            {/* Study Pace */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Study pace</span>
              {isEditing ? (
                <select value={form.studyPace} onChange={e => updateField('studyPace', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4 bg-white">
                  <option value="">Select pace</option>
                  {STUDY_PACES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">{form.studyPace || '—'}</span>
              )}
            </div>

            {/* Session Format */}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 w-32">Session format</span>
              {isEditing ? (
                <select value={form.sessionFormat} onChange={e => updateField('sessionFormat', e.target.value)}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-300 ml-4 bg-white">
                  <option value="">Select format</option>
                  {SESSION_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              ) : (
                <span className="text-sm text-gray-900">{form.sessionFormat || '—'}</span>
              )}
            </div>

          </div>
        </div>

        {/* Courses */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
          <p className="text-sm font-medium text-gray-900 mb-3">Courses</p>
          {isEditing ? (
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.courses.map(c => (
                  <span key={c} className="flex items-center gap-1 text-xs px-2 py-1 bg-purple-50 text-purple-700 rounded-full">
                    {c}
                    <button onClick={() => toggleArrayItem('courses', c)}
                      className="text-purple-400 hover:text-purple-700 ml-0.5">×</button>
                  </span>
                ))}
              </div>
              <input
                placeholder="Type a course and press Enter"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                onKeyDown={e => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    toggleArrayItem('courses', e.target.value.trim())
                    e.target.value = ''
                  }
                }} />
              <p className="text-xs text-gray-400 mt-1">Press Enter to add a course</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.courses.length > 0
                ? form.courses.map(c => (
                    <span key={c} className="text-xs px-2 py-1 bg-purple-50 text-purple-700 rounded-full">{c}</span>
                  ))
                : <span className="text-sm text-gray-400">No courses added yet</span>
              }
            </div>
          )}
        </div>

        {/* Availability */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-3">Availability</p>
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {['Mon AM','Mon PM','Tue AM','Tue PM','Wed AM','Wed PM','Thu AM','Thu PM','Fri AM','Fri PM','Sat AM','Sat PM'].map(slot => (
                <button key={slot} onClick={() => toggleArrayItem('availability', slot)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    form.availability.includes(slot)
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                  }`}>
                  {slot}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.availability.length > 0
                ? form.availability.map(s => (
                    <span key={s} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">{s}</span>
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