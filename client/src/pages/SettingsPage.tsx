import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Download, Trash2, Plus, CreditCard as CardIcon, Tag, Lock, Palette } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Modal } from '../components/ui/Modal'
import { useCategories, useCreateCategory, useDeleteCategory } from '../hooks/useCategories'
import { usePaymentMethods, useCreatePaymentMethod, useDeletePaymentMethod } from '../hooks/usePaymentMethods'
import { useSettingsStore } from '../store/useSettingsStore'
import { settingsApi } from '../api/settings'
import { requestRaw } from '../api/client'
import { CURRENCIES, PAYMENT_METHOD_TYPES } from '../lib/constants'
import toast from 'react-hot-toast'
import type { Theme } from '../types'

const pwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirm: z.string(),
}).refine(d => d.newPassword === d.confirm, { message: 'Passwords do not match', path: ['confirm'] })

function ChangePasswordSection() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof pwSchema>>({
    resolver: zodResolver(pwSchema),
  })
  const [loading, setLoading] = useState(false)

  const onSubmit = async (d: z.infer<typeof pwSchema>) => {
    setLoading(true)
    try {
      await settingsApi.changePassword(d.currentPassword, d.newPassword)
      toast.success('Password changed')
      reset()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Lock size={16} className="text-gray-500" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Change Password</h3>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 max-w-sm">
        <Input type="password" label="Current Password" error={errors.currentPassword?.message} {...register('currentPassword')} />
        <Input type="password" label="New Password" error={errors.newPassword?.message} {...register('newPassword')} />
        <Input type="password" label="Confirm New Password" error={errors.confirm?.message} {...register('confirm')} />
        <Button type="submit" size="sm" loading={loading}>Update Password</Button>
      </form>
    </Card>
  )
}

function AppearanceSection() {
  const { theme, setTheme, displayCurrency, setDisplayCurrency } = useSettingsStore()
  const currencyOptions = CURRENCIES.map(c => ({ value: c.code, label: `${c.code} — ${c.name}` }))
  const themeOptions = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ]

  const handleThemeChange = async (t: Theme) => {
    setTheme(t)
    document.documentElement.classList.toggle('dark', t === 'dark')
    await settingsApi.update({ theme: t })
  }

  const handleCurrencyChange = async (c: string) => {
    setDisplayCurrency(c)
    await settingsApi.update({ displayCurrency: c })
    toast.success('Display currency updated')
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Palette size={16} className="text-gray-500" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Appearance</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 max-w-sm">
        <Select
          label="Display Currency"
          options={currencyOptions}
          value={displayCurrency}
          onChange={e => handleCurrencyChange(e.target.value)}
        />
        <Select
          label="Theme"
          options={themeOptions}
          value={theme}
          onChange={e => handleThemeChange(e.target.value as Theme)}
        />
      </div>
    </Card>
  )
}

function CategoriesSection() {
  const { data: categories } = useCategories()
  const createCat = useCreateCategory()
  const deleteCat = useDeleteCategory()
  const [newName, setNewName] = useState('')

  const handleAdd = async () => {
    if (!newName.trim()) return
    await createCat.mutateAsync({ name: newName.trim(), color: '#6366f1', sortOrder: 0 })
    setNewName('')
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Tag size={16} className="text-gray-500" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Categories</h3>
      </div>
      <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
        {categories?.map(cat => (
          <div key={cat.id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
            <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
            <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{cat.name}</span>
            {cat.isSystem ? (
              <span className="text-xs text-gray-400">System</span>
            ) : (
              <button
                onClick={() => deleteCat.mutate(cat.id)}
                className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-2 max-w-sm">
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          placeholder="New category name"
          className="flex-1 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <Button size="sm" onClick={handleAdd} loading={createCat.isPending}>
          <Plus size={14} /> Add
        </Button>
      </div>
    </Card>
  )
}

function PaymentMethodsSection() {
  const { data: methods } = usePaymentMethods()
  const createPM = useCreatePaymentMethod()
  const deletePM = useDeletePaymentMethod()
  const [modalOpen, setModalOpen] = useState(false)
  const [pmName, setPmName] = useState('')
  const [pmType, setPmType] = useState('credit_card')

  const handleAdd = async () => {
    if (!pmName.trim()) return
    await createPM.mutateAsync({ name: pmName.trim(), type: pmType as any, isActive: true })
    setPmName('')
    setModalOpen(false)
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CardIcon size={16} className="text-gray-500" />
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Payment Methods</h3>
        </div>
        <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Add
        </Button>
      </div>
      <div className="space-y-0 divide-y divide-gray-100 dark:divide-gray-700 max-h-64 overflow-y-auto">
        {!methods?.length ? (
          <p className="text-sm text-gray-400 py-4">No payment methods yet.</p>
        ) : methods.map(pm => (
          <div key={pm.id} className="flex items-center gap-3 py-2.5">
            <CardIcon size={14} className="text-gray-400 flex-shrink-0" />
            <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{pm.name}</span>
            <span className="text-xs text-gray-400">{pm.type.replace('_', ' ')}</span>
            <button
              onClick={() => deletePM.mutate(pm.id)}
              className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Payment Method" size="sm">
        <div className="space-y-3">
          <Input label="Name" placeholder="Visa ending 4242" value={pmName} onChange={e => setPmName(e.target.value)} />
          <Select
            label="Type"
            options={PAYMENT_METHOD_TYPES.map(t => ({ value: t.value, label: t.label }))}
            value={pmType}
            onChange={e => setPmType(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} loading={createPM.isPending}>Add</Button>
          </div>
        </div>
      </Modal>
    </Card>
  )
}

function DataExportSection() {
  const handleCsvExport = async () => {
    const res = await requestRaw('/export/csv')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'subscriptions.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleJsonExport = async () => {
    const res = await requestRaw('/export/json')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'subscriptions-backup.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Download size={16} className="text-gray-500" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Export Data</h3>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" size="sm" onClick={handleCsvExport}>
          <Download size={14} /> Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={handleJsonExport}>
          <Download size={14} /> Export JSON
        </Button>
      </div>
    </Card>
  )
}

export function SettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <AppearanceSection />
      <CategoriesSection />
      <PaymentMethodsSection />
      <ChangePasswordSection />
      <DataExportSection />
    </div>
  )
}
