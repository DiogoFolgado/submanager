import { useLocation, useNavigate } from 'react-router-dom'
import { Plus, Sun, Moon, LogOut } from 'lucide-react'
import { Button } from '../ui/Button'
import { useUIStore } from '../../store/useUIStore'
import { useAuthStore } from '../../store/useAuthStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { authApi } from '../../api/auth'
import toast from 'react-hot-toast'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/subscriptions': 'Subscriptions',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
}

export function Topbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { openSubscriptionModal } = useUIStore()
  const { logout } = useAuthStore()
  const { theme, setTheme } = useSettingsStore()

  const title = PAGE_TITLES[location.pathname] ?? 'SubManager'

  const handleLogout = async () => {
    await authApi.logout()
    logout()
    navigate('/login')
    toast.success('Logged out')
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="Logout"
        >
          <LogOut size={18} />
        </button>

        {location.pathname === '/subscriptions' && (
          <Button onClick={() => openSubscriptionModal()} size="sm" className="ml-2">
            <Plus size={16} />
            Add Subscription
          </Button>
        )}
      </div>
    </header>
  )
}
