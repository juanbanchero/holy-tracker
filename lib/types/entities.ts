import type { 
  Metric as DbMetric, 
  Habit as DbHabit, 
  Goal as DbGoal, 
  Entry as DbEntry,
  MetricConfig,
  WeekDay
} from '@/lib/db/schema'

// Base interfaces extending database types
export interface Metric extends DbMetric {
  config: MetricConfig | null
}

export interface Habit extends DbHabit {
  frequencyDays: number | null
}

export interface Goal extends DbGoal {
  targetValue: string // We store as string in DB but use as number
  linkedMetricIds?: string[] | null
  linkedHabitIds?: string[] | null
}

export interface Entry extends DbEntry {
  value: string // We store as string in DB but use as number
}

// Discriminated unions for different entity types
export type MetricType = 'numeric' | 'scale' | 'boolean' | 'duration'
export type HabitFrequencyType = 'daily' | 'weekly' | 'monthly'
export type GoalOperator = 'gte' | 'lte' | 'eq'
export type GoalPeriod = 'daily' | 'weekly' | 'monthly'
export type EntryType = 'metric' | 'habit'

// Extended types with computed properties
export interface MetricWithStats extends Metric {
  latestValue?: number
  latestDate?: string
  trend?: 'up' | 'down' | 'stable'
  averageValue?: number
}

export interface HabitWithStats extends Habit {
  currentStreak: number
  longestStreak: number
  completionRate: number // percentage
  lastCompletedDate?: string
  isCompletedToday: boolean
}

export interface GoalWithProgress extends Goal {
  currentValue: number
  progressPercentage: number
  isAchieved: boolean
  daysRemaining?: number
  target: Metric | Habit // The actual metric or habit this goal targets
  linkedMetrics?: Metric[] // Linked metrics
  linkedHabits?: Habit[] // Linked habits
}

export interface EntryWithTarget extends Entry {
  target: Metric | Habit // The actual metric or habit this entry belongs to
}

// Input types for creating/updating entities
export interface CreateMetricInput {
  name: string
  type: MetricType
  unit?: string
  config?: MetricConfig
  icon?: string
  color?: string
  category?: string
  displayOrder?: number
}

export interface UpdateMetricInput extends Partial<CreateMetricInput> {
  isArchived?: boolean
}

export interface CreateHabitInput {
  name: string
  frequencyType: HabitFrequencyType
  frequencyTarget: number
  frequencyDays?: WeekDay[]
  icon?: string
  color?: string
  category?: string
  displayOrder?: number
}

export interface UpdateHabitInput extends Partial<CreateHabitInput> {
  isArchived?: boolean
}

export interface CreateGoalInput {
  name: string
  targetType: EntryType
  targetId: string
  operator: GoalOperator
  targetValue: number
  period: GoalPeriod
  startDate?: Date
  endDate?: Date
  linkedMetricIds?: string[]
  linkedHabitIds?: string[]
}

export interface UpdateGoalInput extends Partial<CreateGoalInput> {
  isActive?: boolean
}

export interface CreateEntryInput {
  entryType: EntryType
  targetId: string
  date: Date
  value: number
  note?: string
}

export interface UpdateEntryInput {
  value?: number
  note?: string
}

// Helper type guards
export function isMetric(entity: Metric | Habit): entity is Metric {
  return 'type' in entity && ['numeric', 'scale', 'boolean', 'duration'].includes(entity.type)
}

export function isHabit(entity: Metric | Habit): entity is Habit {
  return 'frequencyType' in entity && 'frequencyTarget' in entity
}

export function isMetricEntry(entry: Entry): boolean {
  return entry.entryType === 'metric'
}

export function isHabitEntry(entry: Entry): boolean {
  return entry.entryType === 'habit'
}

// Utility functions for working with entities
export function getEntityDisplayName(entity: Metric | Habit): string {
  return entity.name
}

export function getEntityIcon(entity: Metric | Habit): string | null {
  return entity.icon
}

export function getEntityColor(entity: Metric | Habit): string | null {
  return entity.color
}

export function getEntityCategory(entity: Metric | Habit): string | null {
  return entity.category
}

// Functions for formatting values based on entity type
export function formatMetricValue(metric: Metric, value: number): string {
  switch (metric.type) {
    case 'numeric':
      const unit = metric.unit ? ` ${metric.unit}` : ''
      return `${value}${unit}`
    
    case 'scale':
      const config = metric.config as { min: number; max: number; labels?: string[] }
      if (config?.labels && config.labels[value - config.min]) {
        return config.labels[value - config.min]
      }
      return `${value}/${config?.max || 10}`
    
    case 'boolean':
      const booleanConfig = metric.config as { trueLabel?: string; falseLabel?: string }
      return value === 1 
        ? (booleanConfig?.trueLabel || 'Yes')
        : (booleanConfig?.falseLabel || 'No')
    
    case 'duration':
      const hours = Math.floor(value)
      const minutes = Math.round((value - hours) * 60)
      if (minutes === 0) return `${hours}h`
      if (hours === 0) return `${minutes}m`
      return `${hours}h ${minutes}m`
    
    default:
      return value.toString()
  }
}

export function formatHabitValue(habit: Habit, value: number): string {
  if (value === 1) return 'Completed'
  if (value === 0) return 'Not completed'
  return `${value} times` // For habits with multiple completions
}

// Function to check if a goal is met
export function isGoalMet(goal: Goal, currentValue: number): boolean {
  const target = parseFloat(goal.targetValue)
  
  switch (goal.operator) {
    case 'gte':
      return currentValue >= target
    case 'lte':
      return currentValue <= target
    case 'eq':
      return Math.abs(currentValue - target) < 0.01 // Account for floating point
    default:
      return false
  }
}

// Function to calculate progress percentage
export function calculateGoalProgress(goal: Goal, currentValue: number): number {
  const target = parseFloat(goal.targetValue)
  
  if (goal.operator === 'lte') {
    // For "less than" goals, invert the progress
    if (currentValue <= target) return 100
    if (target === 0) return 0
    return Math.max(0, (1 - (currentValue - target) / target) * 100)
  }
  
  // For "greater than" and "equal" goals
  if (target === 0) return currentValue > 0 ? 100 : 0
  return Math.min(100, (currentValue / target) * 100)
}

// Function to convert days array to bitmask
export function daysToMask(days: WeekDay[]): number {
  if (!days || days.length === 0) return 0
  
  return days.reduce((mask, day) => mask | day, 0)
}

// Function to get days in frequency mask
export function getFrequencyDays(mask: number | null): WeekDay[] {
  if (!mask) return []
  
  const days: WeekDay[] = []
  const dayValues = [1, 2, 4, 8, 16, 32, 64] // Sunday to Saturday
  
  dayValues.forEach((value, index) => {
    if ((mask & value) === value) {
      days.push(value as WeekDay)
    }
  })
  
  return days
}

// Function to check if habit should be done on a specific date
export function shouldHabitBeDoneOn(habit: Habit, date: Date): boolean {
  if (habit.frequencyType === 'daily') {
    if (!habit.frequencyDays) return true // Every day
    
    const dayOfWeek = date.getDay() // 0 = Sunday, 6 = Saturday
    const dayMask = 1 << dayOfWeek
    return (habit.frequencyDays & dayMask) === dayMask
  }
  
  // For weekly and monthly, more complex logic would be needed
  // This is a simplified version
  return true
}

// Export grouped by category for easier imports
export const EntityTypes = {
  MetricType: ['numeric', 'scale', 'boolean', 'duration'] as const,
  HabitFrequencyType: ['daily', 'weekly', 'monthly'] as const,
  GoalOperator: ['gte', 'lte', 'eq'] as const,
  GoalPeriod: ['daily', 'weekly', 'monthly'] as const,
  EntryType: ['metric', 'habit'] as const,
} as const