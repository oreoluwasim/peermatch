import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProfileStatus } from './api'

export function useProfileCheck() {
  const navigate = useNavigate()
  const [profileReady, setProfileReady] = useState(null)

  useEffect(() => {
    getProfileStatus()
      .then(data => {
        if (!data.isComplete) {
          navigate('/profile-setup')
        } else {
          setProfileReady(true)
        }
      })
      .catch(() => setProfileReady(true)) // fail open so network errors don't block the page
  }, [])

  return profileReady
}