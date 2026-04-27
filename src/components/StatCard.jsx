export default function StatCard({ label, value, delta }) {
  return (
    <div className="bg-white border border-gray-100 rounded-lg p-4">
      <p className="text-2xl font-medium text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
      {delta && <p className="text-xs mt-1 text-green-600">{delta}</p>}
    </div>
  )
}