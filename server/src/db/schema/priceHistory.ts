import { pgTable, uuid, varchar, char, date, text, timestamp, numeric } from 'drizzle-orm/pg-core'
import { subscriptions } from './subscriptions'
import { currencies } from './currencies'

export const priceHistory = pgTable('price_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  subscriptionId: uuid('subscription_id').notNull().references(() => subscriptions.id, { onDelete: 'cascade' }),
  oldAmount: numeric('old_amount', { precision: 12, scale: 4 }),
  newAmount: numeric('new_amount', { precision: 12, scale: 4 }).notNull(),
  currencyCode: char('currency_code', { length: 3 }).notNull().references(() => currencies.code),
  billingCycle: varchar('billing_cycle', { length: 16 }).notNull(),
  effectiveDate: date('effective_date').notNull(),
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
