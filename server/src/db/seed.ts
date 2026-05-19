import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { config } from 'dotenv'
import path from 'path'
import { currencies } from './schema/currencies'
import { categories } from './schema/categories'
import { appConfig } from './schema/appConfig'

config({ path: path.resolve(process.cwd(), 'env', '.env.development') })

async function seed() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const db = drizzle(pool)

  console.log('Seeding currencies...')
  await db.insert(currencies).values([
    { code: 'USD', name: 'US Dollar', symbol: '$', isDefault: true },
    { code: 'EUR', name: 'Euro', symbol: '€', isDefault: false },
    { code: 'GBP', name: 'British Pound', symbol: '£', isDefault: false },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', isDefault: false },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', isDefault: false },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', isDefault: false },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', isDefault: false },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', isDefault: false },
  ]).onConflictDoNothing()

  console.log('Seeding categories...')
  await db.insert(categories).values([
    { name: 'Entertainment', icon: 'tv', color: '#f59e0b', isSystem: true, sortOrder: 1 },
    { name: 'SaaS / Productivity', icon: 'zap', color: '#6366f1', isSystem: true, sortOrder: 2 },
    { name: 'Finance', icon: 'landmark', color: '#10b981', isSystem: true, sortOrder: 3 },
    { name: 'Health & Fitness', icon: 'heart-pulse', color: '#ef4444', isSystem: true, sortOrder: 4 },
    { name: 'News & Media', icon: 'newspaper', color: '#3b82f6', isSystem: true, sortOrder: 5 },
    { name: 'Cloud & Dev Tools', icon: 'cloud', color: '#8b5cf6', isSystem: true, sortOrder: 6 },
    { name: 'Gaming', icon: 'gamepad-2', color: '#f97316', isSystem: true, sortOrder: 7 },
    { name: 'Education', icon: 'graduation-cap', color: '#06b6d4', isSystem: true, sortOrder: 8 },
    { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899', isSystem: true, sortOrder: 9 },
    { name: 'Other', icon: 'package', color: '#6b7280', isSystem: true, sortOrder: 10 },
  ]).onConflictDoNothing()

  console.log('Seeding app config...')
  await db.insert(appConfig).values([
    { key: 'display_currency', value: '"USD"' },
    { key: 'theme', value: '"system"' },
    { key: 'setup_complete', value: 'false' },
    { key: 'password_hash', value: 'null' },
  ]).onConflictDoNothing()

  console.log('Seed complete.')
  await pool.end()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
