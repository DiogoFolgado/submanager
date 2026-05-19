import type { Request, Response, NextFunction } from 'express'
import { db } from '../../config/database'
import { subscriptions, categories, paymentMethods } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'
import { format } from '@fast-csv/format'

export async function exportCsv(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const statusFilter = req.query.status as string | undefined

    const rows = await db.select({
      subscription: subscriptions,
      category: categories,
      paymentMethod: paymentMethods,
    })
      .from(subscriptions)
      .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
      .leftJoin(paymentMethods, eq(subscriptions.paymentMethodId, paymentMethods.id))
      .where(statusFilter ? sql`${subscriptions.status} = ${statusFilter}` : undefined)

    res.setHeader('Content-Disposition', 'attachment; filename="subscriptions.csv"')
    res.setHeader('Content-Type', 'text/csv')

    const csvStream = format({ headers: true })
    csvStream.pipe(res)

    for (const r of rows) {
      csvStream.write({
        name: r.subscription.name,
        status: r.subscription.status,
        amount: r.subscription.amount,
        currency: r.subscription.currencyCode,
        billing_cycle: r.subscription.billingCycle,
        next_billing_date: r.subscription.nextBillingDate,
        category: r.category?.name ?? '',
        payment_method: r.paymentMethod?.name ?? '',
        notes: r.subscription.notes ?? '',
        website: r.subscription.websiteUrl ?? '',
        started_on: r.subscription.startedOn ?? '',
      })
    }

    csvStream.end()
  } catch (err) { next(err) }
}

export async function exportJson(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await db.select({
      subscription: subscriptions,
      category: categories,
      paymentMethod: paymentMethods,
    })
      .from(subscriptions)
      .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
      .leftJoin(paymentMethods, eq(subscriptions.paymentMethodId, paymentMethods.id))

    const data = rows.map(r => ({
      ...r.subscription,
      category: r.category,
      paymentMethod: r.paymentMethod,
    }))

    res.setHeader('Content-Disposition', 'attachment; filename="subscriptions-backup.json"')
    res.json({ exportedAt: new Date().toISOString(), count: data.length, subscriptions: data })
  } catch (err) { next(err) }
}
