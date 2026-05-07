export default function MatchCard({ match }) {
  const scoreColor = match.compatibilityScore >= 85
    ? 'bg-teal-50 text-teal-800'
    : 'bg-purple-50 text-purple-800'

  const typeLabel = match.type === 'study_partner'
    ? 'Study partner'
    : match.type === 'tutoring'
      ? 'Tutor'
      : match.type

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100">
      <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
        {match.initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{match.name}</p>
        <p className="text-xs text-gray-500">{match.subject} · {typeLabel}</p>
      </div>
      {match.compatibilityScore ? (
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${scoreColor}`}>
          {match.compatibilityScore}%
        </span>
      ) : (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-50 text-gray-400">
          —
        </span>
      )}
    </div>
  )
}