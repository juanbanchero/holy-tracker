import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  date,
  numeric,
  time,
  pgEnum,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const habitTypeEnum = pgEnum('habit_type', ['binary', 'numeric'])
export const frequencyTypeEnum = pgEnum('frequency_type', ['daily', 'weekly', 'custom'])
export const themeEnum = pgEnum('theme', ['light', 'dark', 'auto'])

// Habits table
export const habits = pgTable('habits', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  type: habitTypeEnum('type').notNull().default('binary'),
  icon: text('icon'),
  color: text('color'),
  frequencyType: frequencyTypeEnum('frequency_type').notNull().default('daily'),
  frequencyTarget: integer('frequency_target').notNull().default(1),
  unit: text('unit'),
  goal: numeric('goal', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Habit completions table
export const habitCompletions = pgTable('habit_completions', {
  id: uuid('id').defaultRandom().primaryKey(),
  habitId: uuid('habit_id')
    .notNull()
    .references(() => habits.id, { onDelete: 'cascade' }),
  date: date('date').notNull(),
  value: numeric('value', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// User settings table
export const userSettings = pgTable('user_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().unique(),
  timezone: text('timezone').notNull().default('UTC'),
  theme: themeEnum('theme').notNull().default('auto'),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(false),
  reminderTime: time('reminder_time'),
})

// Relations
export const habitsRelations = relations(habits, ({ many }) => ({
  completions: many(habitCompletions),
}))

export const habitCompletionsRelations = relations(habitCompletions, ({ one }) => ({
  habit: one(habits, {
    fields: [habitCompletions.habitId],
    references: [habits.id],
  }),
}))

// Type exports
export type Habit = typeof habits.$inferSelect
export type NewHabit = typeof habits.$inferInsert
export type HabitCompletion = typeof habitCompletions.$inferSelect
export type NewHabitCompletion = typeof habitCompletions.$inferInsert
export type UserSettings = typeof userSettings.$inferSelect
export type NewUserSettings = typeof userSettings.$inferInsert