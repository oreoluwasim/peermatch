import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { submitVerification } from '../services/api'

const SUBJECTS = [
  'Introduction to Programming','Data Structures','Algorithms',
  'Object-Oriented Programming','Database Systems','Operating Systems',
  'Computer Networks','Linear Algebra','Calculus','Statistics',
  'Discrete Mathematics','Software Engineering','Web Development',
  'Artificial Intelligence','Python','Java','C++'
]

function FileUploadSlot({ label, hint, file, onChange, required }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {!required && <span className="text-gray-400 font-normal"> · optional</span>}
      </label>
      <p className="text-xs text-gray-500 mb-2">{hint}</p>
      <label className={`block border border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
        file ? 'border-teal-400 bg-teal-50' : 'border-gray-300 hover:border-teal-400 hover:bg-teal-50'
      }`}>
        {file ? (
          <p className="text-sm text-teal-700 font-medium">✓ {file.name}</p>
        ) : (
          <>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.5" className="mx-auto mb-1 text-gray-400">
              <path d="M12 15V3M8 7l4-4 4 4"/><path d="M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2"/>
            </svg>
            <p className="text-sm text-gray-500">Click to upload</p>
            <p className="text-xs text-gray-400 mt-0.5">PDF or JPG · max 10 MB</p>
          </>
        )}
        <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg" onChange={onChange} />
      </label>
    </div>
  )
}

export default function VerificationForm() {
  const navigate = useNavigate()
  const [selSubjects, setSelSubjects] = useState([])
  const [declaration, setDeclaration] = useState('')
  const [transcript, setTranscript] = useState(null)
  const [recLetter, setRecLetter] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggle = (s) =>
    setSelSubjects(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )

  const canSubmit = transcript && selSubjects.length > 0 && declaration.trim().length > 20

  const handleSubmit = async () => {
    if (!canSubmit) return
    setLoading(true)
    setError('')
    try {
      await submitVerification(selSubjects, declaration, transcript, recLetter)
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
        <p className="text-lg font-medium text-gray-900 mb-2">Application submitted</p>
        <p className="text-sm text-gray-500 mb-3">
          Your peer tutor application is under review. The admin team will check your transcript
          and supporting documents before approving your account.
        </p>
        <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-4 py-3 mb-6">
          You'll be notified once approved. This usually takes 1–2 business days.
        </p>
        <button onClick={() => navigate('/tutor')}
          className="bg-teal-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-teal-800">
          Back to dashboard
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-lg">

        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-teal-700"></div>
          <span className="font-medium text-sm">PeerMatch</span>
          <span className="text-xs text-gray-400">· Become a peer tutor</span>
        </div>
        <h1 className="text-xl font-medium text-gray-900 mb-1">Apply to become a peer tutor</h1>
        <p className="text-sm text-gray-500 mb-1">
          PeerMatch connects verified student tutors with learners who need academic support.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          To get verified, submit your transcript and tell us which courses you're confident teaching.
          A lecturer recommendation letter strengthens your application but is not required.
        </p>

        {/* Subjects */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Courses you can tutor
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Select every course you've passed and feel confident teaching to a fellow student.
          </p>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map(s => (
              <button key={s} onClick={() => toggle(s)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  selSubjects.includes(s)
                    ? 'bg-teal-50 border-teal-500 text-teal-800'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Declaration */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your tutoring statement
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Briefly describe your academic strengths, your grade in the courses above,
            and how you'd approach helping a struggling student.
          </p>
          <textarea
            value={declaration}
            onChange={e => setDeclaration(e.target.value)}
            rows={4}
            placeholder="e.g. I scored an A in Data Structures and Algorithms in my 300 level second semester. I enjoy breaking down complex concepts with diagrams and worked examples…"
            className="w-full text-sm border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none placeholder-gray-300"
          />
          <p className={`text-xs mt-1 ${declaration.trim().length < 20 ? 'text-gray-400' : 'text-teal-600'}`}>
            {declaration.trim().length < 20
              ? `${20 - declaration.trim().length} more characters needed`
              : '✓ Statement looks good'}
          </p>
        </div>

        {/* Transcript upload — required */}
        <FileUploadSlot
          label="Academic transcript"
          hint="Your most recent result printout or official transcript showing grades in the courses above."
          file={transcript}
          onChange={e => setTranscript(e.target.files[0])}
          required
        />

        {/* Recommendation letter — optional */}
        <FileUploadSlot
          label="Lecturer recommendation letter"
          hint="A letter from a lecturer or course coordinator who can vouch for your academic ability. Strengthens your application."
          file={recLetter}
          onChange={e => setRecLetter(e.target.files[0])}
          required={false}
        />

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          disabled={!canSubmit || loading}
          onClick={handleSubmit}
          className="w-full py-2.5 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Submitting…' : 'Submit application'}
        </button>

        <p className="text-xs text-gray-400 text-center mt-3">
          Your documents are only visible to PeerMatch administrators.
        </p>
      </div>
    </div>
  )
}