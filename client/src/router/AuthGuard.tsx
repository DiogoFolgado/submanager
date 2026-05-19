import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const { setAuthenticated } = useAuthStore()

  const { data, isError, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    retry: false,
  })

  useEffect(() => {
    if (isError) {
      setAuthenticated(false)
      navigate('/login')
    } else if (data?.authenticated) {
      setAuthenticated(true)
    }
  }, [data, isError, navigate, setAuthenticated])

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="h-8 w-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isError) return null

  return <>{children}</>
}
