import { pgTable, char, varchar, boolean, timestamp } from 'drizzle-orm/pg-core'

export const currencies = pgTable('currencies', {
  code: char('code', { length: 3 }).primaryKey(),
  name: varchar('name', { length: 64 }).notNull(),
  symbol: varchar('symbol', { length: 8 }).notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
