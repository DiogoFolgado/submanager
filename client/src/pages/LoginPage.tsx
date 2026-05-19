import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Zap, Lock } from 'lucide-react'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { ApiError } from '../api/client'
import toast from 'react-hot-toast'

const schema = z.object({ password: z.string().min(1, 'Password is required') })

export function LoginPage() {
  const navigate = useNavigate()
  const { setAuthenticated } = useAuthStore()
  const [isSetup, setIsSetup] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<{ password: string }>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async ({ password }: { password: string }) => {
    setLoading(true)
    try {
      if (isSetup) {
        await authApi.setup(password)
      } else {
        await authApi.login(password)
      }
      setAuthenticated(true)
      navigate('/dashboard')
    } catch (err) {
      if (err instanceof ApiError && err.code === 'NOT_SETUP') {
        setIsSetup(true)
        toast('First time? Set a password to get started.', { icon: '👋' })
      } else {
        toast.error(err instanceof Error ? err.message : 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="h-14 w-14 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-200">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SubManager</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {isSetup ? 'Create a password to protect your data' : 'Enter your password to continue'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <Lock size={16} />
              <span className="text-sm font-medium">{isSetup ? 'Set password' : 'Password'}</span>
            </div>
            <Input
              type="password"
              placeholder={isSetup ? 'At least 8 characters' : 'Enter your password'}
              error={errors.password?.message}
              autoFocus
              {...register('password')}
            />
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            {isSetup ? 'Create account' : 'Sign in'}
          </Button>
        </form>
      </div>
    </div>
  )
}
