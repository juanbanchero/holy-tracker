import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  date,
  numeric,
  pgEnum,
  jsonb,
  index,
} from 'drizzle-orm/pg-core'
import { relations, sql } from 'drizzle-orm'

// ==================== ENUMS ====================

export const metricTypeEnum = pgEnum('metric_type', [
  'numeric',
  'scale', 
  'boolean',
  'duration'
])

export const habitFrequencyTypeEnum = pgEnum('habit_frequency_type', [
  'daily',
  'weekly',
  'monthly'
])

export const goalOperatorEnum = pgEnum('goal_operator', [
  'gte',
  'lte', 
  'eq'
])

export const goalPeriodEnum = pgEnum('goal_period', [
  'daily',
  'weekly',
  'monthly'
])

export const entryTypeEnum = pgEnum('entry_type', [
  'metric',
  'habit'
])

// Weekday bitmask enum
export enum WeekDay {
  Sunday = 1,
  Monday = 2,
  Tuesday = 4,
  Wednesday = 8,
  Thursday = 16,
  Friday = 32,
  Saturday = 64
}

// ==================== TABLES ====================

// Metrics table - Things to track/measure
export const metrics = pgTable('metrics', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  type: metricTypeEnum('type').notNull(),
  unit: text('unit'),
  config: jsonb('config').$type<MetricConfig>(),
  icon: text('icon'),
  color: text('color'),
  category: text('category'),
  displayOrder: integer('display_order').default(0),
  isArchived: boolean('is_archived').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('idx_metrics_user_id').on(table.userId),
  displayOrderIdx: index('idx_metrics_display_order').on(table.userId, table.displayOrder),
  categoryIdx: index('idx_metrics_category').on(table.userId, table.category),
  archivedIdx: index('idx_metrics_archived').on(table.userId, table.isArchived),
}))

// Habits table - Things to do regularly
export const habits = pgTable('habits_v2', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  frequencyType: habitFrequencyTypeEnum('frequency_type').notNull().default('daily'),
  frequencyTarget: integer('frequency_target').notNull().default(1),
  frequencyDays: integer('frequency_days'), // Bitmask for days of week
  icon: text('icon'),
  color: text('color'),
  category: text('category'),
  displayOrder: integer('display_order').default(0),
  isArchived: boolean('is_archived').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('idx_habits_v2_user_id').on(table.userId),
  displayOrderIdx: index('idx_habits_v2_display_order').on(table.userId, table.displayOrder),
  categoryIdx: index('idx_habits_v2_category').on(table.userId, table.category),
  archivedIdx: index('idx_habits_v2_archived').on(table.userId, table.isArchived),
}))

// Goals table - Time-bound targets
export const goals = pgTable('goals', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  targetType: entryTypeEnum('target_type').notNull(),
  targetId: uuid('target_id').notNull(),
  operator: goalOperatorEnum('operator').notNull().default('gte'),
  targetValue: numeric('target_value', { precision: 10, scale: 2 }).notNull(),
  period: goalPeriodEnum('period').notNull(),
  startDate: date('start_date'),
  endDate: date('end_date'),
  linkedMetricIds: uuid('linked_metric_ids').array().default(sql`'{}'::uuid[]`),
  linkedHabitIds: uuid('linked_habit_ids').array().default(sql`'{}'::uuid[]`),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('idx_goals_user_id').on(table.userId),
  targetIdx: index('idx_goals_target').on(table.targetType, table.targetId),
  activeIdx: index('idx_goals_active').on(table.userId, table.isActive),
  datesIdx: index('idx_goals_dates').on(table.userId, table.startDate, table.endDate),
}))

// Entries table - Unified storage for metric values and habit completions
export const entries = pgTable('entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  entryType: entryTypeEnum('entry_type').notNull(),
  targetId: uuid('target_id').notNull(),
  date: date('date').notNull(),
  value: numeric('value', { precision: 10, scale: 2 }).notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('idx_entries_user_id').on(table.userId),
  dateIdx: index('idx_entries_date').on(table.userId, table.date),
  targetIdx: index('idx_entries_target').on(table.entryType, table.targetId, table.date),
  lookupIdx: index('idx_entries_lookup').on(table.userId, table.entryType, table.targetId, table.date),
}))

// ==================== RELATIONS ====================

export const metricsRelations = relations(metrics, ({ many }) => ({
  entries: many(entries),
  goals: many(goals),
}))

export const habitsRelations = relations(habits, ({ many }) => ({
  entries: many(entries),
  goals: many(goals),
}))

export const goalsRelations = relations(goals, ({ one }) => ({
  metric: one(metrics, {
    fields: [goals.targetId],
    references: [metrics.id],
  }),
  habit: one(habits, {
    fields: [goals.targetId],
    references: [habits.id],
  }),
}))

export const entriesRelations = relations(entries, ({ one }) => ({
  metric: one(metrics, {
    fields: [entries.targetId],
    references: [metrics.id],
  }),
  habit: one(habits, {
    fields: [entries.targetId],  
    references: [habits.id],
  }),
}))

// ==================== TYPE EXPORTS ====================

export type Metric = typeof metrics.$inferSelect
export type NewMetric = typeof metrics.$inferInsert
export type Habit = typeof habits.$inferSelect
export type NewHabit = typeof habits.$inferInsert
export type Goal = typeof goals.$inferSelect
export type NewGoal = typeof goals.$inferInsert
export type Entry = typeof entries.$inferSelect
export type NewEntry = typeof entries.$inferInsert

// ==================== HELPER TYPES ====================

export interface MetricConfig {
  min?: number
  max?: number
  step?: number
  precision?: number
  labels?: string[]
  trueLabel?: string
  falseLabel?: string
  format?: 'hours' | 'minutes' | 'hhmm'
  emojis?: string[]
}