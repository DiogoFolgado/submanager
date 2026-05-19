import { useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { useSubscriptions } from '../hooks/useSubscriptions'
import { useCategories } from '../hooks/useCategories'
import { useUIStore } from '../store/useUIStore'
import { SubscriptionTable } from '../components/subscriptions/SubscriptionTable'
import { SubscriptionForm } from '../components/subscriptions/SubscriptionForm'
import { Select } from '../components/ui/Select'
import { Input } from '../components/ui/Input'
import type { SubscriptionStatus } from '../types'

export function SubscriptionsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<SubscriptionStatus | ''>('')
  const [categoryId, setCategoryId] = useState('')

  const { data: categories } = useCategories()
  const { data: subscriptions, isLoading } = useSubscriptions({
    search: search || undefined,
    status: (status as SubscriptionStatus) || undefined,
    categoryId: categoryId || undefined,
  })

  const { subscriptionModalOpen, editingSubscriptionId, openSubscriptionModal, closeSubscriptionModal } = useUIStore()

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...(categories?.map(c => ({ value: c.id, label: c.name })) ?? []),
  ]

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'trial', label: 'Trial' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="Search subscriptions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select
            options={statusOptions}
            value={status}
            onChange={e => setStatus(e.target.value as SubscriptionStatus | '')}
            className="w-36"
          />
          <Select
            options={categoryOptions}
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
            className="w-44"
          />
        </div>
      </div>

      <SubscriptionTable subscriptions={subscriptions ?? []} loading={isLoading} />

      <SubscriptionForm
        open={subscriptionModalOpen}
        onClose={closeSubscriptionModal}
        editingId={editingSubscriptionId}
      />
    </div>
  )
}
