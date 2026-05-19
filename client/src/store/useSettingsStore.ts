import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme } from '../types'

interface SettingsStore {
  displayCurrency: string
  theme: Theme
  setDisplayCurrency: (currency: string) => void
  setTheme: (theme: Theme) => void
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      displayCurrency: 'USD',
      theme: 'system',
      setDisplayCurrency: (currency) => set({ displayCurrency: currency }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'settings-store' }
  )
)
