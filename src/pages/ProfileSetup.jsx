import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import { updateProfile } from '../services/api'

const styleOpts = ['Visual', 'Auditory', 'Reading / Writing', 'Kinesthetic']
const paceOpts = ['Fast-paced', 'Balanced', 'Slow & thorough']
const formatOpts = ['Online', 'In-person', 'No preference']
const goalOpts = ['Study partner', 'Peer tutor', 'Group study', 'Project collaborator']
const slots = ['Mon AM','Mon PM','Tue AM','Tue PM','Wed AM','Wed PM','Thu AM','Thu PM','Fri AM','Fri PM','Sat AM','Sat PM']

export default function ProfileSetup() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase()

  const [dept, setDept] = useState('')
  const [year, setYear] = useState('')
  const [gpa, setGpa] = useState(3)
  const [selStyle, setSelStyle] = useState('')
  const [selPace, setSelPace] = useState('')
  const [selFormat, setSelFormat] = useState('')
  const [selGoals, setSelGoals] = useState([])
  const [selSlots, setSelSlots] = useState([])
  const [courses, setCourses] = useState([])
  const [courseInput, setCourseInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggleGoal = (v) => setSelGoals(prev =>
    prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]
  )
  const toggleSlot = (v) => setSelSlots(prev =>
    prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]
  )

  const addCourse = () => {
    if (courseInput.trim()) {
      setCourses(prev => [...prev, courseInput.trim()])
      setCourseInput('')
    }
  }

  const filled = [dept, year, courses.length, selStyle, selPace, selFormat, selSlots.length]
    .filter(Boolean).length
  const pct = Math.round((filled / 7) * 100)

  const handleSave = async () => {
    if (pct < 50) {
      setError('Please fill in at least 50% of your profile before continuing.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await updateProfile({
        department: dept,
        year: year,
        gpa: parseFloat(gpa),
        learning_style: selStyle,
        study_pace: selPace,
        session_format: selFormat,
        availability: selSlots,
        courses: courses,
      })
      navigate('/matches')
    } catch (err) {
      setError('Failed to save profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-xl">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-sm font-medium text-purple-800">
            {initials}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Set up your learner profile</p>
            <p className="text-xs text-gray-500">Helps the ML engine find your best-fit peers</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-500">Profile completeness</span>
          <span className="text-xs font-medium text-gray-700">{pct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full mb-6 overflow-hidden">
          <div className="h-full bg-purple-600 rounded-full transition-all" style={{ width: pct + '%' }}></div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        <p className="text-sm font-medium text-gray-900 mb-1">
          Academic info
          <span className="text-xs font-normal text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full ml-2">feeds ML engine</span>
        </p>
        <p className="text-xs text-gray-500 mb-4">Used to calculate your compatibility score</p>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
            <select value={dept} onChange={e => setDept(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500">
              <option value="">Select</option>
              {['Computer Science','Engineering','Mathematics','Business Administration','Medicine','Law'].map(d => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year / Level</label>
            <select value={year} onChange={e => setYear(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500">
              <option value="">Select</option>
              {['Year 1','Year 2','Year 3','Year 4','Postgraduate'].map(y => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-1">Current courses</label>
          <div className="flex gap-2 mb-2">
            <input value={courseInput} onChange={e => setCourseInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCourse()}
              placeholder="e.g. Data Structures"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
            <button onClick={addCourse}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
              + Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {courses.map((c, i) => (
              <span key={i} className="flex items-center gap-1 bg-purple-50 text-purple-800 text-xs px-3 py-1 rounded-full border border-purple-200">
                {c}
                <span onClick={() => setCourses(courses.filter((_, j) => j !== i))}
                  className="cursor-pointer font-medium ml-1">×</span>
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-2">
            GPA: <span className="text-purple-700 font-medium">{parseFloat(gpa).toFixed(1)}</span>
          </label>
          <input type="range" min="1" max="5" step="0.1" value={gpa}
            onChange={e => setGpa(e.target.value)} className="w-full" />
        </div>

        <hr className="border-gray-100 mb-6" />

        <p className="text-sm font-medium text-gray-900 mb-1">
          Learning preferences
          <span className="text-xs font-normal text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full ml-2">feeds ML engine</span>
        </p>
        <p className="text-xs text-gray-500 mb-4">Matches you with peers who study the same way</p>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-2">Learning style</label>
          <div className="flex flex-wrap gap-2">
            {styleOpts.map(o => (
              <button key={o} onClick={() => setSelStyle(o)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selStyle === o
                    ? 'bg-purple-50 border-purple-500 text-purple-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{o}</button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-2">Study pace</label>
          <div className="flex flex-wrap gap-2">
            {paceOpts.map(o => (
              <button key={o} onClick={() => setSelPace(o)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selPace === o
                    ? 'bg-purple-50 border-purple-500 text-purple-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{o}</button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-2">Session format</label>
          <div className="flex flex-wrap gap-2">
            {formatOpts.map(o => (
              <button key={o} onClick={() => setSelFormat(o)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selFormat === o
                    ? 'bg-purple-50 border-purple-500 text-purple-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{o}</button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-2">Goals</label>
          <div className="flex flex-wrap gap-2">
            {goalOpts.map(o => (
              <button key={o} onClick={() => toggleGoal(o)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selGoals.includes(o)
                    ? 'bg-purple-50 border-purple-500 text-purple-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{o}</button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-2">Availability</label>
          <div className="grid grid-cols-4 gap-1.5">
            {slots.map(s => (
              <button key={s} onClick={() => toggleSlot(s)}
                className={`py-1.5 rounded-lg text-xs border transition-colors ${
                  selSlots.includes(s)
                    ? 'bg-teal-50 border-teal-500 text-teal-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{s}</button>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={loading || pct < 50}
          className="w-full py-2.5 rounded-lg text-sm font-medium text-white transition-colors bg-purple-700 hover:bg-purple-800 disabled:opacity-40 disabled:cursor-not-allowed">
          {loading ? 'Saving profile...' : 'Save profile and find matches →'}
        </button>

        <p className="text-xs text-gray-400 text-center mt-3">
          You need at least 50% completion to continue
        </p>
      </div>
    </div>
  )
}