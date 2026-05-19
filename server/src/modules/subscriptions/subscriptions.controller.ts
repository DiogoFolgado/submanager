import type { Request, Response, NextFunction } from 'express'
import {
  createSubscriptionSchema, updateSubscriptionSchema, subscriptionFiltersSchema,
} from '@submanager/shared'
import { db } from '../../config/database'
import { subscriptions, categories, paymentMethods, priceHistory } from '../../db/schema'
import { eq, and, ilike, sql, asc, desc, gte, lte } from 'drizzle-orm'
import { ok, okPaginated } from '../../lib/response'
import { createError } from '../../middleware/errorHandler'
import { fetchLogoUrl } from '../../lib/logoFetcher'

function toMonthly(amount: number, cycle: string): number {
  switch (cycle) {
    case 'weekly': return amount * 52 / 12
    case 'quarterly': return amount / 3
    case 'annual': return amount / 12
    case 'lifetime': return 0
    default: return amount
  }
}

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters = subscriptionFiltersSchema.parse(req.query)
    const { status, categoryId, search, sort, order, page, limit } = filters
    const offset = (page - 1) * limit

    const conditions = []
    if (status) conditions.push(eq(subscriptions.status, status))
    if (categoryId) conditions.push(eq(subscriptions.categoryId, categoryId))
    if (search) conditions.push(ilike(subscriptions.name, `%${search}%`))

    const whereClause = conditions.length ? and(...conditions) : undefined

    const sortCol = {
      name: subscriptions.name,
      amount: subscriptions.amount,
      nextBillingDate: subscriptions.nextBillingDate,
      createdAt: subscriptions.createdAt,
    }[sort] ?? subscriptions.nextBillingDate

    const orderFn = order === 'desc' ? desc : asc

    const [rows, countResult] = await Promise.all([
      db.select({
        subscription: subscriptions,
        category: categories,
        paymentMethod: paymentMethods,
      })
        .from(subscriptions)
        .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
        .leftJoin(paymentMethods, eq(subscriptions.paymentMethodId, paymentMethods.id))
        .where(whereClause)
        .orderBy(orderFn(sortCol))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(subscriptions).where(whereClause),
    ])

    const total = Number(countResult[0]?.count ?? 0)
    const data = rows.map(r => ({ ...r.subscription, category: r.category, paymentMethod: r.paymentMethod }))

    res.json(okPaginated(data, { total, page, limit, totalPages: Math.ceil(total / limit) }))
  } catch (err) { next(err) }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const [row] = await db.select({
      subscription: subscriptions,
      category: categories,
      paymentMethod: paymentMethods,
    })
      .from(subscriptions)
      .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
      .leftJoin(paymentMethods, eq(subscriptions.paymentMethodId, paymentMethods.id))
      .where(eq(subscriptions.id, id))

    if (!row) throw createError('Subscription not found', 404)
    res.json(ok({ ...row.subscription, category: row.category, paymentMethod: row.paymentMethod }))
  } catch (err) { next(err) }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = createSubscriptionSchema.parse(req.body)

    let logoUrl: string | null = null
    if (data.websiteUrl) {
      logoUrl = await fetchLogoUrl(data.websiteUrl)
    }

    const [row] = await db.insert(subscriptions).values({
      name: data.name,
      description: data.description ?? null,
      websiteUrl: data.websiteUrl || null,
      logoUrl,
      categoryId: data.categoryId ?? null,
      paymentMethodId: data.paymentMethodId ?? null,
      amount: String(data.amount),
      currencyCode: data.currencyCode,
      billingCycle: data.billingCycle,
      nextBillingDate: data.nextBillingDate,
      billingDayOfMonth: data.billingDayOfMonth ?? null,
      status: data.status,
      isTrial: data.isTrial,
      trialEndDate: data.trialEndDate ?? null,
      notes: data.notes ?? null,
      notifyDaysBefore: data.notifyDaysBefore,
      startedOn: data.startedOn ?? null,
    }).returning()

    await db.insert(priceHistory).values({
      subscriptionId: row.id,
      oldAmount: null,
      newAmount: String(data.amount),
      currencyCode: data.currencyCode,
      billingCycle: data.billingCycle,
      effectiveDate: data.nextBillingDate,
    })

    res.status(201).json(ok(row))
  } catch (err) { next(err) }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const data = updateSubscriptionSchema.parse(req.body)

    const [existing] = await db.select().from(subscriptions).where(eq(subscriptions.id, id))
    if (!existing) throw createError('Subscription not found', 404)

    const amountChanged = data.amount !== undefined && String(data.amount) !== existing.amount

    const [updated] = await db.update(subscriptions)
      .set({
        ...data,
        amount: data.amount !== undefined ? String(data.amount) : undefined,
        websiteUrl: data.websiteUrl || null,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, id))
      .returning()

    if (amountChanged && data.amount) {
      await db.insert(priceHistory).values({
        subscriptionId: id,
        oldAmount: existing.amount,
        newAmount: String(data.amount),
        currencyCode: data.currencyCode ?? existing.currencyCode,
        billingCycle: data.billingCycle ?? existing.billingCycle,
        effectiveDate: new Date().toISOString().split('T')[0],
      })
    }

    res.json(ok(updated))
  } catch (err) { next(err) }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const [existing] = await db.select().from(subscriptions).where(eq(subscriptions.id, id))
    if (!existing) throw createError('Subscription not found', 404)

    await db.update(subscriptions)
      .set({ status: 'cancelled', cancelledOn: new Date().toISOString().split('T')[0], updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
    res.json(ok({ deleted: true }))
  } catch (err) { next(err) }
}

export async function cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const cancelledOn = (req.body as { cancelled_on?: string }).cancelled_on ?? new Date().toISOString().split('T')[0]

    const [existing] = await db.select().from(subscriptions).where(eq(subscriptions.id, id))
    if (!existing) throw createError('Subscription not found', 404)

    const [updated] = await db.update(subscriptions)
      .set({ status: 'cancelled', cancelledOn, updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning()
    res.json(ok(updated))
  } catch (err) { next(err) }
}

export async function reactivate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const [existing] = await db.select().from(subscriptions).where(eq(subscriptions.id, id))
    if (!existing) throw createError('Subscription not found', 404)

    const [updated] = await db.update(subscriptions)
      .set({ status: 'active', cancelledOn: null, updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning()
    res.json(ok(updated))
  } catch (err) { next(err) }
}

export async function getPriceHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const rows = await db.select().from(priceHistory)
      .where(eq(priceHistory.subscriptionId, id))
      .orderBy(desc(priceHistory.effectiveDate))
    res.json(ok(rows))
  } catch (err) { next(err) }
}

export async function getUpcoming(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const days = parseInt(String(req.query.days ?? '30'), 10)
    const today = new Date().toISOString().split('T')[0]
    const future = new Date(Date.now() + days * 86400000).toISOString().split('T')[0]

    const rows = await db.select({
      subscription: subscriptions,
      category: categories,
    })
      .from(subscriptions)
      .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
      .where(and(
        eq(subscriptions.status, 'active'),
        gte(subscriptions.nextBillingDate, today),
        lte(subscriptions.nextBillingDate, future),
      ))
      .orderBy(asc(subscriptions.nextBillingDate))

    const now = Date.now()
    const data = rows.map(r => ({
      ...r.subscription,
      categoryName: r.category?.name ?? null,
      categoryColor: r.category?.color ?? null,
      daysUntil: Math.ceil((new Date(r.subscription.nextBillingDate).getTime() - now) / 86400000),
    }))

    res.json(ok(data))
  } catch (err) { next(err) }
}

export async function getTrials(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await db.select().from(subscriptions)
      .where(and(eq(subscriptions.isTrial, true), eq(subscriptions.status, 'trial')))
      .orderBy(asc(subscriptions.trialEndDate))

    const now = Date.now()
    const data = rows.map(r => ({
      ...r,
      daysUntilExpiry: r.trialEndDate
        ? Math.ceil((new Date(r.trialEndDate).getTime() - now) / 86400000)
        : null,
    }))

    res.json(ok(data))
  } catch (err) { next(err) }
}
