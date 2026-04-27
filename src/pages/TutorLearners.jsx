import { useState, useEffect } from 'react'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorLearners } from '../services/api'

export default function TutorLearners() {
  const [learners, setLearners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTutorLearners()
      .then(data => setLearners(data.learners || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading learners...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">My learners</h1>
        <p className="text-sm text-gray-500 mb-6">
          Students you have active or past sessions with
        </p>

        {learners.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No learners yet</p>
            <p className="text-xs text-gray-500">Learners will appear here once you have sessions</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-5 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
              <span className="col-span-2">Learner</span>
              <span>Department</span>
              <span>Sessions</span>
              <span>Progress</span>
            </div>
            {learners.map((l) => (
              <div key={l.id} className="grid grid-cols-5 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                    {l.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{l.name}</p>
                    <p className="text-xs text-gray-400">{l.email}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-600">{l.department}</span>
                <span className="text-sm text-gray-600">{l.totalSessions} sessions</span>
                <div className="w-24">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${l.progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-400">{l.progress}% complete</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}