import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { verifyPayment } from '../services/api'

export default function PaymentVerify() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('verifying')

  useEffect(() => {
    const reference = searchParams.get('reference')
    if (!reference) {
      setStatus('error')
      return
    }
    verifyPayment(reference)
      .then(data => {
        if (data.status === 'success') {
          setStatus('success')
        } else {
          setStatus('failed')
        }
      })
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-8 w-full max-w-md text-center">
        {status === 'verifying' && (
          <>
            <div className="w-10 h-10 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm font-medium text-gray-900">Verifying payment...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-900 mb-1">Payment successful!</p>
            <p className="text-sm text-gray-500 mb-6">Your session has been confirmed and the tutor notified.</p>
            <button onClick={() => navigate('/sessions')}
              className="bg-purple-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-800">
              View sessions
            </button>
          </>
        )}
        {(status === 'failed' || status === 'error') && (
          <>
            <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2">
                <circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-900 mb-1">Payment failed</p>
            <p className="text-sm text-gray-500 mb-6">Something went wrong. Your session is saved — try paying again.</p>
            <button onClick={() => navigate('/sessions')}
              className="bg-purple-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-800">
              Go to sessions
            </button>
          </>
        )}
      </div>
    </div>
  )
}