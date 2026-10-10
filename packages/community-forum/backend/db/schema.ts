import { pgTable, text, timestamp, uuid, integer, jsonb, decimal, type AnyPgColumn } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  pcp_id: text('pcp_id').notNull().unique(),
  pcp_file: jsonb('pcp_file').notNull(),
  pcp_version: text('pcp_version').notNull(),
  pcp_schema_hash: text('pcp_schema_hash'),
  pcp_migrated_from: jsonb('pcp_migrated_from').$type<string[]>(),
  pcp_raw: jsonb('pcp_raw'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  last_active: timestamp('last_active').defaultNow().notNull(),
  karma: integer('karma').default(0).notNull(),
  bounty_earnings: integer('bounty_earnings').default(0).notNull(),
  hall_of_fame_rank: integer('hall_of_fame_rank'),
  trust_score: decimal('trust_score', { precision: 3, scale: 2 }).default('0.5').notNull(),
  moderation_flags: jsonb('moderation_flags').$type<string[]>().default(sql`'{}'`),
})

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  audience: text('audience').notNull(),
  color: text('color'),
  icon: text('icon'),
  parent_id: uuid('parent_id').references((): AnyPgColumn => categories.id),
  min_trust_score: decimal('min_trust_score', { precision: 3, scale: 2 }).default('0.0').notNull(),
})

export const threads = pgTable('threads', {
  id: uuid('id').primaryKey().defaultRandom(),
  author_id: uuid('author_id').notNull().references(() => users.id),
  category_id: uuid('category_id').notNull().references(() => categories.id),
  title: text('title').notNull(),
  content: text('content').notNull(),
  tags: jsonb('tags').$type<string[]>(),
  audience: text('audience').notNull(),
  upvotes: integer('upvotes').default(0).notNull(),
  view_count: integer('view_count').default(0).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
})

export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  thread_id: uuid('thread_id').notNull().references(() => threads.id),
  author_id: uuid('author_id').notNull().references(() => users.id),
  parent_id: uuid('parent_id').references((): AnyPgColumn => posts.id),
  content: text('content').notNull(),
  upvotes: integer('upvotes').default(0).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  edited_at: timestamp('edited_at'),
})

export const achievements = pgTable('achievements', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id').notNull().references(() => users.id),
  type: text('type').notNull(),
  badge_id: text('badge_id').notNull(),
  earned_at: timestamp('earned_at').defaultNow().notNull(),
})
