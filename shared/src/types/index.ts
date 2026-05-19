export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'lifetime'
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled' | 'trial'
export type PaymentMethodType = 'credit_card' | 'debit_card' | 'paypal' | 'bank' | 'crypto' | 'other'
export type Theme = 'light' | 'dark' | 'system'

export interface ApiResponse<T> {
  data: T | null
  error: { message: string; code: string } | null
  meta: Record<string, unknown> | null
}

export interface PaginatedMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface Currency {
  code: string
  name: string
  symbol: string
  isDefault: boolean
}

export interface Category {
  id: string
  name: string
  icon: string | null
  color: string
  isSystem: boolean
  sortOrder: number
  createdAt: string
}

export interface PaymentMethod {
  id: string
  name: string
  type: PaymentMethodType
  lastFour: string | null
  expiryMonth: number | null
  expiryYear: number | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Subscription {
  id: string
  name: string
  description: string | null
  websiteUrl: string | null
  logoUrl: string | null
  categoryId: string | null
  paymentMethodId: string | null
  amount: string
  currencyCode: string
  billingCycle: BillingCycle
  nextBillingDate: string
  billingDayOfMonth: number | null
  status: SubscriptionStatus
  isTrial: boolean
  trialEndDate: string | null
  notes: string | null
  notifyDaysBefore: number
  startedOn: string | null
  cancelledOn: string | null
  createdAt: string
  updatedAt: string
  category?: Category | null
  paymentMethod?: PaymentMethod | null
}

export interface PriceHistory {
  id: string
  subscriptionId: string
  oldAmount: string | null
  newAmount: string
  currencyCode: string
  billingCycle: BillingCycle
  effectiveDate: string
  note: string | null
  createdAt: string
}

export interface AnalyticsSummary {
  totalMonthly: number
  totalAnnual: number
  activeCount: number
  pausedCount: number
  cancelledCount: number
  trialCount: number
  currency: string
}

export interface CategorySpend {
  categoryId: string | null
  categoryName: string
  categoryColor: string
  categoryIcon: string | null
  monthlyAmount: number
  annualAmount: number
  percentage: number
  count: number
}

export interface MonthlyTrendPoint {
  month: string
  year: number
  monthLabel: string
  totalMonthly: number
}

export interface YearOverYearData {
  month: string
  currentYear: number
  previousYear: number
}

export interface UpcomingRenewal {
  id: string
  name: string
  logoUrl: string | null
  amount: string
  currencyCode: string
  nextBillingDate: string
  daysUntil: number
  categoryName: string | null
  categoryColor: string | null
}

export interface TrialSubscription {
  id: string
  name: string
  logoUrl: string | null
  trialEndDate: string
  daysUntilExpiry: number
  amount: string
  currencyCode: string
}

export interface AppSettings {
  displayCurrency: string
  theme: Theme
  setupComplete: boolean
}
