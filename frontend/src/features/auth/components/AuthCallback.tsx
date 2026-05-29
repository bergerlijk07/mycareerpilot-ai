import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAppDispatch } from '../../../store'
import { setToken } from '../authSlice'

export default function AuthCallback() {
  const [params] = useSearchParams()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    const token = params.get('token')
    if (token) {
      dispatch(setToken(token))
      navigate('/dashboard')
    } else {
      navigate('/login')
    }
  }, [])

  return null
}
