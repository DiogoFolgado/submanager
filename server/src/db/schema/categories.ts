import { pgTable, uuid, varchar, char, boolean, smallint, timestamp } from 'drizzle-orm/pg-core'

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 64 }).notNull().unique(),
  icon: varchar('icon', { length: 64 }),
  color: char('color', { length: 7 }).notNull().default('#6366f1'),
  isSystem: boolean('is_system').notNull().default(false),
  sortOrder: smallint('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
