import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import { register as registerApi } from '../services/api'

export default function Registration() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [role, setRole] = useState('learner')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    first_name: '', last_name: '', student_id: '',
    email: '', department: '', year: '', password: ''
  })

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await registerApi({ ...form, role })
      login(data.user, data.token)
      navigate('/profile-setup')
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-md">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-purple-700"></div>
          <span className="font-medium text-sm">PeerMatch</span>
          <span className="text-xs text-gray-400">· Nile University</span>
        </div>
        <h1 className="text-xl font-medium text-gray-900 mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-5">Join as a learner or peer tutor</p>

        <div className="grid grid-cols-2 border border-purple-600 rounded-lg overflow-hidden mb-5">
          {['learner', 'tutor'].map(r => (
            <button key={r}
              onClick={() => setRole(r)}
              style={{
                background: role === r ? '#7C3AED' : 'transparent',
                color: role === r ? '#fff' : '#7C3AED'
              }}
              className="py-2 text-sm font-medium transition-colors">
              {r === 'learner' ? 'Student (Learner)' : 'Student (Tutor)'}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">First name</label>
            <input value={form.first_name} onChange={e => set('first_name', e.target.value)}
              placeholder="Oreoluwa" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Last name</label>
            <input value={form.last_name} onChange={e => set('last_name', e.target.value)}
              placeholder="Sim-Afe" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
          </div>
        </div>

        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">Student ID</label>
          <input value={form.student_id} onChange={e => set('student_id', e.target.value)}
            placeholder="20220269" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
        </div>

        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">Institutional email</label>
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
            placeholder="you@nileuniversity.edu.ng" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
            <select value={form.department} onChange={e => set('department', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500">
              <option value="">Select</option>
              {['Computer Science','Engineering','Mathematics','Business Administration','Medicine','Law'].map(d => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year</label>
            <select value={form.year} onChange={e => set('year', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500">
              <option value="">Select</option>
              {['Year 1','Year 2','Year 3','Year 4','Postgraduate'].map(y => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
          <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
            placeholder="Min. 8 characters" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" />
        </div>

        <button onClick={handleSubmit} disabled={loading}
          className="w-full bg-purple-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-purple-800 transition-colors disabled:opacity-50">
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <span onClick={() => navigate('/login')} className="text-purple-700 cursor-pointer font-medium">Sign in</span>
        </p>
      </div>
    </div>
  )
}