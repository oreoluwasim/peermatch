import { useState, useEffect } from 'react'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorEarnings } from '../services/api'

export default function Earnings() {
  const [stats, setStats] = useState({ totalEarned: 0, pending: 0, paidOut: 0 })
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTutorEarnings()
      .then(data => {
        if (data.stats) setStats(data.stats)
        if (data.transactions) setTransactions(data.transactions)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading earnings...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Earnings</h1>
        <p className="text-sm text-gray-500 mb-6">Track your income and request payouts</p>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            [`₦${stats.totalEarned.toLocaleString()}`, 'Total earned', 'This semester'],
            [`₦${stats.pending.toLocaleString()}`, 'Pending payout', 'Awaiting release'],
            [`₦${stats.paidOut.toLocaleString()}`, 'Total paid out', 'Across all sessions']
          ].map(([v, l, s]) => (
            <div key={l} className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-2xl font-medium text-gray-900 mb-1">{v}</p>
              <p className="text-sm text-gray-700">{l}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s}</p>
            </div>
          ))}
        </div>

        {stats.pending > 0 && (
          <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-teal-900">₦{stats.pending.toLocaleString()} available for payout</p>
              <p className="text-xs text-teal-600 mt-0.5">Transfers to your bank account within 2 business days</p>
            </div>
            <button className="bg-teal-700 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors">
              Request payout
            </button>
          </div>
        )}

        {transactions.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No transactions yet</p>
            <p className="text-xs text-gray-500">Earnings will appear here after sessions are completed</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-4 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
              <span className="col-span-2">Learner & course</span>
              <span>Date</span>
              <span>Amount & status</span>
            </div>
            {transactions.map((t) => (
              <div key={t.id} className="grid grid-cols-4 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="col-span-2">
                  <p className="text-sm text-gray-900">{t.learner}</p>
                  <p className="text-xs text-gray-500">{t.course}</p>
                </div>
                <span className="text-sm text-gray-500">{t.date}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{t.amount}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    t.status === 'paid' ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {t.status === 'paid' ? 'Paid' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}