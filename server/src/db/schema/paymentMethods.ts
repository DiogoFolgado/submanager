import { pgTable, uuid, varchar, char, boolean, smallint, timestamp } from 'drizzle-orm/pg-core'

export const paymentMethods = pgTable('payment_methods', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 64 }).notNull(),
  type: varchar('type', { length: 32 }).notNull(),
  lastFour: char('last_four', { length: 4 }),
  expiryMonth: smallint('expiry_month'),
  expiryYear: smallint('expiry_year'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
