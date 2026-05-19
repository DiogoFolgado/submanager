import { create } from 'zustand'

interface UIStore {
  sidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void

  subscriptionModalOpen: boolean
  editingSubscriptionId: string | null
  openSubscriptionModal: (id?: string) => void
  closeSubscriptionModal: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  subscriptionModalOpen: false,
  editingSubscriptionId: null,
  openSubscriptionModal: (id) => set({ subscriptionModalOpen: true, editingSubscriptionId: id ?? null }),
  closeSubscriptionModal: () => set({ subscriptionModalOpen: false, editingSubscriptionId: null }),
}))
