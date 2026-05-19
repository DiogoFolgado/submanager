import { pgTable, uuid, char, numeric, timestamp } from 'drizzle-orm/pg-core'
import { currencies } from './currencies'

export const exchangeRates = pgTable('exchange_rates', {
  id: uuid('id').primaryKey().defaultRandom(),
  baseCurrency: char('base_currency', { length: 3 }).notNull().references(() => currencies.code),
  targetCurrency: char('target_currency', { length: 3 }).notNull().references(() => currencies.code),
  rate: numeric('rate', { precision: 18, scale: 8 }).notNull(),
  fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull().defaultNow(),
})
