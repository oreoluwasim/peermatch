import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { submitVerification } from '../services/api'

const subjects = [
  'Data Structures','Algorithms','Linear Algebra','Calculus',
  'Operating Systems','Databases','Statistics','Python'
]

export default function VerificationForm() {
  const navigate = useNavigate()
  const [selSubjects, setSelSubjects] = useState([])
  const [file, setFile] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggle = (s) =>
    setSelSubjects(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )

  const handleSubmit = async () => {
    if (!file || selSubjects.length === 0) return
    setLoading(true)
    setError('')
    try {
      await submitVerification(selSubjects, file)
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-md text-center">
        <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#BA7517" strokeWidth="2">
            <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>
          </svg>
        </div>
        <p className="text-lg font-medium text-gray-900 mb-2">Submitted — pending review</p>
        <p className="text-sm text-gray-500 mb-2">Your credentials have been sent to the admin team for verification (FR11).</p>
        <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-4 py-3 mb-6">
          You'll receive an email once your tutor account is approved. This usually takes 1–2 business days.
        </p>
        <button
          onClick={() => navigate('/tutor')}
          className="bg-teal-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-800"
        >
          Go to tutor dashboard
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-lg">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-teal-700"></div>
          <span className="font-medium text-sm">PeerMatch</span>
          <span className="text-xs text-gray-400">· Tutor verification</span>
        </div>
        <h1 className="text-xl font-medium text-gray-900 mb-1">Submit your credentials</h1>
        <p className="text-sm text-gray-500 mb-6">Reviewed by admin before your tutor account goes live</p>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">Subjects you can teach</label>
          <div className="flex flex-wrap gap-2">
            {subjects.map(s => (
              <button key={s} onClick={() => toggle(s)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selSubjects.includes(s)
                    ? 'bg-teal-50 border-teal-500 text-teal-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >{s}</button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload credentials</label>
          <p className="text-xs text-gray-500 mb-2">Transcript or academic certificate — PDF, JPG · max 10 MB</p>
          <label className="block border border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50 transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-2 text-gray-400">
              <path d="M12 15V3M8 7l4-4 4 4"/><path d="M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2"/>
            </svg>
            <p className="text-sm text-gray-600">{file ? file.name : 'Click to upload'}</p>
            <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg" onChange={e => setFile(e.target.files[0])} />
          </label>
          {file && <p className="text-xs text-teal-700 mt-2 flex items-center gap-1">✓ {file.name} ready to submit</p>}
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          disabled={!file || selSubjects.length === 0 || loading}
          onClick={handleSubmit}
          className="w-full py-2.5 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Submitting...' : 'Submit for verification'}
        </button>
      </div>
    </div>
  )
}