import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createSubscriptionSchema, type CreateSubscriptionInput } from '@submanager/shared'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import { useCreateSubscription, useUpdateSubscription, useSubscription } from '../../hooks/useSubscriptions'
import { useCategories } from '../../hooks/useCategories'
import { usePaymentMethods } from '../../hooks/usePaymentMethods'
import { BILLING_CYCLE_LABELS, CURRENCIES } from '../../lib/constants'

interface Props {
  open: boolean
  onClose: () => void
  editingId?: string | null
}

const DEFAULT_VALUES: Partial<CreateSubscriptionInput> = {
  status: 'active',
  billingCycle: 'monthly',
  currencyCode: 'USD',
  isTrial: false,
  notifyDaysBefore: 3,
}

export function SubscriptionForm({ open, onClose, editingId }: Props) {
  const isEditing = !!editingId
  const { data: existing } = useSubscription(editingId ?? '')
  const { data: categories } = useCategories()
  const { data: paymentMethods } = usePaymentMethods()
  const createMutation = useCreateSubscription()
  const updateMutation = useUpdateSubscription()

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<CreateSubscriptionInput>({
    resolver: zodResolver(createSubscriptionSchema),
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (existing && isEditing) {
      reset({
        ...DEFAULT_VALUES,
        name: existing.name,
        description: existing.description ?? undefined,
        websiteUrl: existing.websiteUrl ?? undefined,
        categoryId: existing.categoryId ?? undefined,
        paymentMethodId: existing.paymentMethodId ?? undefined,
        amount: Number(existing.amount),
        currencyCode: existing.currencyCode,
        billingCycle: existing.billingCycle,
        nextBillingDate: existing.nextBillingDate,
        status: existing.status,
        isTrial: existing.isTrial,
        trialEndDate: existing.trialEndDate ?? undefined,
        notes: existing.notes ?? undefined,
        notifyDaysBefore: existing.notifyDaysBefore,
        startedOn: existing.startedOn ?? undefined,
      })
    } else if (!isEditing) {
      reset(DEFAULT_VALUES)
    }
  }, [existing, isEditing, reset])

  const isTrial = watch('isTrial')

  const onSubmit = async (data: CreateSubscriptionInput) => {
    if (isEditing && editingId) {
      await updateMutation.mutateAsync({ id: editingId, data })
    } else {
      await createMutation.mutateAsync(data)
    }
    onClose()
  }

  const cycleOptions = Object.entries(BILLING_CYCLE_LABELS).map(([value, label]) => ({ value, label }))
  const currencyOptions = CURRENCIES.map(c => ({ value: c.code, label: `${c.code} — ${c.name}` }))
  const categoryOptions = categories?.map(c => ({ value: c.id, label: c.name })) ?? []
  const paymentOptions = paymentMethods?.map(p => ({ value: p.id, label: p.name })) ?? []
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'trial', label: 'Trial' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? 'Edit Subscription' : 'Add Subscription'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input label="Name *" placeholder="Netflix, Spotify..." error={errors.name?.message} {...register('name')} />
          </div>
          <Input
            label="Amount *"
            type="number"
            step="0.01"
            placeholder="9.99"
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />
          <Select label="Currency" options={currencyOptions} {...register('currencyCode')} />
          <Select label="Billing Cycle" options={cycleOptions} {...register('billingCycle')} />
          <Input
            label="Next Billing Date *"
            type="date"
            error={errors.nextBillingDate?.message}
            {...register('nextBillingDate')}
          />
          <Select label="Category" options={categoryOptions} placeholder="— None —" {...register('categoryId')} />
          <Select label="Payment Method" options={paymentOptions} placeholder="— None —" {...register('paymentMethodId')} />
          <Select label="Status" options={statusOptions} {...register('status')} />
          <Input label="Website URL" placeholder="https://netflix.com" {...register('websiteUrl')} />
          <Input label="Started On" type="date" {...register('startedOn')} />
          <div className="col-span-2">
            <Textarea label="Notes" placeholder="Any notes..." {...register('notes')} />
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <input type="checkbox" id="isTrial" {...register('isTrial')} className="h-4 w-4 rounded border-gray-300 text-brand-600" />
            <label htmlFor="isTrial" className="text-sm text-gray-700 dark:text-gray-300">This is a trial</label>
          </div>
          {isTrial && (
            <div className="col-span-2">
              <Input label="Trial End Date" type="date" error={errors.trialEndDate?.message} {...register('trialEndDate')} />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>
            {isEditing ? 'Save Changes' : 'Add Subscription'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
