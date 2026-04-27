import { useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'

const disputes = [
  { id: 1, type: 'No-show', learner: 'Chidi Nwosu', tutor: 'Emeka Okafor', desc: 'Tutor did not attend the scheduled session and did not notify the learner.', filed: '1h ago', status: 'open' },
  { id: 2, type: 'Payment', learner: 'Ada Bello', tutor: 'Sade Kalu', desc: 'Learner claims payment was deducted but session was never confirmed by tutor.', filed: 'Yesterday', status: 'open' },
  { id: 3, type: 'Conduct', learner: 'Musa Danladi', tutor: 'Kola Adeyemi', desc: 'Learner reports inappropriate communication during a session.', filed: '3 days ago', status: 'resolved' },
]

export default function Disputes() {
  const [resolved, setResolved] = useState([3])

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Disputes & reports</h1>
        <p className="text-sm text-gray-500 mb-6">Review and resolve reported issues between learners and tutors (FR12)</p>

        <div className="space-y-4">
          {disputes.map(d => (
            <div key={d.id} className="bg-white border border-gray-100 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${d.type === 'No-show' ? 'bg-red-50 text-red-700' : d.type === 'Payment' ? 'bg-amber-50 text-amber-700' : 'bg-purple-50 text-purple-700'}`}>{d.type}</span>
                    <span className="text-xs text-gray-400">Filed {d.filed}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{d.learner} vs {d.tutor}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${resolved.includes(d.id) ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'}`}>
                  {resolved.includes(d.id) ? 'Resolved' : 'Open'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4 bg-gray-50 rounded-lg p-3">{d.desc}</p>
              {!resolved.includes(d.id) && (
                <div className="flex gap-3">
                  <button onClick={() => setResolved([...resolved, d.id])} className="flex-1 py-2 bg-teal-700 text-white text-sm rounded-lg hover:bg-teal-800 transition-colors">Mark as resolved</button>
                  <button className="flex-1 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors">Contact both parties</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}