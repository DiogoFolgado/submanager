import { pgTable, uuid, varchar, text, char, boolean, smallint, date, timestamp, numeric } from 'drizzle-orm/pg-core'
import { categories } from './categories'
import { paymentMethods } from './paymentMethods'
import { currencies } from './currencies'

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 128 }).notNull(),
  description: text('description'),
  websiteUrl: varchar('website_url', { length: 512 }),
  logoUrl: varchar('logo_url', { length: 512 }),
  categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
  paymentMethodId: uuid('payment_method_id').references(() => paymentMethods.id, { onDelete: 'set null' }),
  amount: numeric('amount', { precision: 12, scale: 4 }).notNull(),
  currencyCode: char('currency_code', { length: 3 }).notNull().references(() => currencies.code),
  billingCycle: varchar('billing_cycle', { length: 16 }).notNull(),
  nextBillingDate: date('next_billing_date').notNull(),
  billingDayOfMonth: smallint('billing_day_of_month'),
  status: varchar('status', { length: 16 }).notNull().default('active'),
  isTrial: boolean('is_trial').notNull().default(false),
  trialEndDate: date('trial_end_date'),
  notes: text('notes'),
  notifyDaysBefore: smallint('notify_days_before').notNull().default(3),
  startedOn: date('started_on'),
  cancelledOn: date('cancelled_on'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
