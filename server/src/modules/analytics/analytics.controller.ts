import type { Request, Response, NextFunction } from 'express'
import { analyticsQuerySchema } from '@submanager/shared'
import { db } from '../../config/database'
import { subscriptions, categories, exchangeRates } from '../../db/schema'
import { eq, and, sql, desc } from 'drizzle-orm'
import { ok } from '../../lib/response'

async function getRate(from: string, to: string): Promise<number> {
  if (from === to) return 1
  const [row] = await db.select().from(exchangeRates)
    .where(and(eq(exchangeRates.baseCurrency, from), eq(exchangeRates.targetCurrency, to)))
    .orderBy(desc(exchangeRates.fetchedAt))
    .limit(1)
  return row ? Number(row.rate) : 1
}

function toMonthly(amount: number, cycle: string): number {
  switch (cycle) {
    case 'weekly': return (amount * 52) / 12
    case 'quarterly': return amount / 3
    case 'annual': return amount / 12
    case 'lifetime': return 0
    default: return amount
  }
}

export async function summary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currency } = analyticsQuerySchema.parse(req.query)

    const rows = await db.select().from(subscriptions)

    let totalMonthly = 0
    let activeCount = 0, pausedCount = 0, cancelledCount = 0, trialCount = 0

    for (const s of rows) {
      const rate = await getRate(s.currencyCode, currency)
      const monthly = toMonthly(Number(s.amount) * rate, s.billingCycle)

      if (s.status === 'active' || s.status === 'trial') totalMonthly += monthly
      if (s.status === 'active') activeCount++
      else if (s.status === 'paused') pausedCount++
      else if (s.status === 'cancelled') cancelledCount++
      else if (s.status === 'trial') trialCount++
    }

    res.json(ok({
      totalMonthly: Math.round(totalMonthly * 100) / 100,
      totalAnnual: Math.round(totalMonthly * 12 * 100) / 100,
      activeCount,
      pausedCount,
      cancelledCount,
      trialCount,
      currency,
    }))
  } catch (err) { next(err) }
}

export async function byCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currency } = analyticsQuerySchema.parse(req.query)

    const rows = await db.select({
      subscription: subscriptions,
      category: categories,
    })
      .from(subscriptions)
      .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
      .where(sql`${subscriptions.status} IN ('active', 'trial')`)

    const categoryMap = new Map<string, {
      categoryId: string | null
      categoryName: string
      categoryColor: string
      categoryIcon: string | null
      monthlyAmount: number
      count: number
    }>()

    for (const r of rows) {
      const key = r.category?.id ?? '__uncategorized__'
      const rate = await getRate(r.subscription.currencyCode, currency)
      const monthly = toMonthly(Number(r.subscription.amount) * rate, r.subscription.billingCycle)

      if (!categoryMap.has(key)) {
        categoryMap.set(key, {
          categoryId: r.category?.id ?? null,
          categoryName: r.category?.name ?? 'Uncategorized',
          categoryColor: r.category?.color ?? '#6b7280',
          categoryIcon: r.category?.icon ?? null,
          monthlyAmount: 0,
          count: 0,
        })
      }
      const entry = categoryMap.get(key)!
      entry.monthlyAmount += monthly
      entry.count++
    }

    const total = Array.from(categoryMap.values()).reduce((s, c) => s + c.monthlyAmount, 0)
    const result = Array.from(categoryMap.values()).map(c => ({
      ...c,
      monthlyAmount: Math.round(c.monthlyAmount * 100) / 100,
      annualAmount: Math.round(c.monthlyAmount * 12 * 100) / 100,
      percentage: total > 0 ? Math.round((c.monthlyAmount / total) * 10000) / 100 : 0,
    })).sort((a, b) => b.monthlyAmount - a.monthlyAmount)

    res.json(ok(result))
  } catch (err) { next(err) }
}

export async function monthlyTrend(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currency, months } = analyticsQuerySchema.parse(req.query)

    const active = await db.select().from(subscriptions)
      .where(sql`${subscriptions.status} IN ('active', 'trial', 'paused')`)

    const points: Array<{ month: string; year: number; monthLabel: string; totalMonthly: number }> = []

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(1)
      d.setMonth(d.getMonth() - i)
      const year = d.getFullYear()
      const month = d.getMonth() + 1
      const monthLabel = d.toLocaleString('en', { month: 'short', year: '2-digit' })

      let total = 0
      for (const s of active) {
        const startedAt = s.startedOn ? new Date(s.startedOn) : new Date(s.createdAt)
        const cancelledAt = s.cancelledOn ? new Date(s.cancelledOn) : null

        const pointDate = new Date(year, month - 1, 15)
        if (startedAt > pointDate) continue
        if (cancelledAt && cancelledAt < pointDate) continue

        const rate = await getRate(s.currencyCode, currency)
        total += toMonthly(Number(s.amount) * rate, s.billingCycle)
      }

      points.push({
        month: `${year}-${String(month).padStart(2, '0')}`,
        year,
        monthLabel,
        totalMonthly: Math.round(total * 100) / 100,
      })
    }

    res.json(ok(points))
  } catch (err) { next(err) }
}

export async function yearOverYear(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currency } = analyticsQuerySchema.parse(req.query)
    const currentYear = new Date().getFullYear()
    const prevYear = currentYear - 1

    const active = await db.select().from(subscriptions)
      .where(sql`${subscriptions.status} IN ('active', 'trial', 'paused', 'cancelled')`)

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const result = months.map((label, i) => {
      const month = i + 1
      return { month: label, currentYear: 0, previousYear: 0 }
    })

    for (const s of active) {
      const startedAt = s.startedOn ? new Date(s.startedOn) : new Date(s.createdAt)
      const cancelledAt = s.cancelledOn ? new Date(s.cancelledOn) : null

      for (let m = 0; m < 12; m++) {
        for (const yr of [currentYear, prevYear]) {
          const pointDate = new Date(yr, m, 15)
          if (startedAt > pointDate) continue
          if (cancelledAt && cancelledAt < pointDate) continue

          const rate = await getRate(s.currencyCode, currency)
          const monthly = toMonthly(Number(s.amount) * rate, s.billingCycle)

          if (yr === currentYear) result[m].currentYear += monthly
          else result[m].previousYear += monthly
        }
      }
    }

    const rounded = result.map(r => ({
      ...r,
      currentYear: Math.round(r.currentYear * 100) / 100,
      previousYear: Math.round(r.previousYear * 100) / 100,
    }))

    res.json(ok(rounded))
  } catch (err) { next(err) }
}
