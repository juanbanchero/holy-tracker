import { z } from 'zod'
import { WeekDay } from '@/lib/db/schema'

// Enum schemas
export const MetricTypeSchema = z.enum(['numeric', 'scale', 'binary', 'duration'])
export const HabitFrequencyTypeSchema = z.enum(['daily', 'weekly', 'monthly'])
export const GoalOperatorSchema = z.enum(['gte', 'lte', 'eq'])
export const GoalPeriodSchema = z.enum(['daily', 'weekly', 'monthly'])
export const EntryTypeSchema = z.enum(['metric', 'habit'])

// Configuration schemas
export const ScaleConfigSchema = z.object({
  min: z.number().int().min(0),
  max: z.number().int().min(1),
  labels: z.array(z.string()).optional(),
}).refine(data => data.max > data.min, {
  message: 'Max must be greater than min',
})

export const DurationConfigSchema = z.object({
  format: z.enum(['hours', 'minutes', 'hhmm']),
  defaultValue: z.number().min(0).optional(),
})

export const BinaryConfigSchema = z.object({
  trueLabel: z.string().optional(),
  falseLabel: z.string().optional(),
})

export const NumericConfigSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional(),
  precision: z.number().int().min(0).max(10).optional(),
}).refine(data => {
  if (data.min !== undefined && data.max !== undefined) {
    return data.max > data.min
  }
  return true
}, {
  message: 'Max must be greater than min',
})

export const MetricConfigSchema = z.union([
  ScaleConfigSchema,
  DurationConfigSchema,
  BinaryConfigSchema,
  NumericConfigSchema,
])

// Metric schemas
export const CreateMetricSchema = z.object({
  name: z.string().min(1).max(100),
  type: MetricTypeSchema,
  unit: z.string().max(20).optional(),
  config: MetricConfigSchema.optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  category: z.string().max(50).optional(),
  displayOrder: z.number().int().min(0).optional(),
}).refine(data => {
  // Validate that numeric types have appropriate config
  if (data.type === 'scale' && data.config) {
    return ScaleConfigSchema.safeParse(data.config).success
  }
  if (data.type === 'duration' && data.config) {
    return DurationConfigSchema.safeParse(data.config).success
  }
  if (data.type === 'binary' && data.config) {
    return BinaryConfigSchema.safeParse(data.config).success
  }
  if (data.type === 'numeric' && data.config) {
    return NumericConfigSchema.safeParse(data.config).success
  }
  return true
}, {
  message: 'Config must match the metric type',
})

export const UpdateMetricSchema = CreateMetricSchema.partial().extend({
  isArchived: z.boolean().optional(),
})

// Habit schemas
const WeekDaySchema = z.nativeEnum(WeekDay)

export const CreateHabitSchema = z.object({
  name: z.string().min(1).max(100),
  frequencyType: HabitFrequencyTypeSchema,
  frequencyTarget: z.number().int().min(1).max(100),
  frequencyDays: z.array(WeekDaySchema).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  category: z.string().max(50).optional(),
  displayOrder: z.number().int().min(0).optional(),
}).refine(data => {
  // For daily habits, frequencyDays makes sense
  // For weekly habits, frequencyTarget is the number of times per week
  // For monthly habits, frequencyTarget is the number of times per month
  if (data.frequencyType === 'daily' && data.frequencyTarget > 1) {
    // Multiple times per day is valid
    return true
  }
  if (data.frequencyType === 'weekly' && data.frequencyTarget > 7) {
    return false // Can't do something more than 7 times per week
  }
  if (data.frequencyType === 'monthly' && data.frequencyTarget > 31) {
    return false // Can't do something more than 31 times per month
  }
  return true
}, {
  message: 'Frequency target must be valid for the frequency type',
})

export const UpdateHabitSchema = CreateHabitSchema.partial().extend({
  isArchived: z.boolean().optional(),
})

// Goal schemas
export const CreateGoalSchema = z.object({
  name: z.string().min(1).max(100),
  targetType: EntryTypeSchema,
  targetId: z.string().uuid(),
  operator: GoalOperatorSchema,
  targetValue: z.number().min(0),
  period: GoalPeriodSchema,
  startDate: z.date().optional(),
  endDate: z.date().optional(),
}).refine(data => {
  // If both dates are provided, end must be after start
  if (data.startDate && data.endDate) {
    return data.endDate > data.startDate
  }
  return true
}, {
  message: 'End date must be after start date',
})

export const UpdateGoalSchema = CreateGoalSchema.partial().extend({
  isActive: z.boolean().optional(),
})

// Entry schemas
export const CreateEntrySchema = z.object({
  entryType: EntryTypeSchema,
  targetId: z.string().uuid(),
  date: z.date(),
  value: z.number().min(0),
  note: z.string().max(500).optional(),
}).refine(data => {
  // For habit entries, value should typically be 0 or 1 (or higher for multiple completions)
  if (data.entryType === 'habit') {
    return Number.isInteger(data.value) && data.value >= 0
  }
  return true
}, {
  message: 'Habit entries must have integer values',
})

export const UpdateEntrySchema = z.object({
  value: z.number().min(0).optional(),
  note: z.string().max(500).optional(),
})

// Batch operation schemas
export const BatchCreateEntriesSchema = z.object({
  entries: z.array(CreateEntrySchema).min(1).max(100),
})

export const BatchUpdateGoalsSchema = z.object({
  goalIds: z.array(z.string().uuid()).min(1).max(50),
  updates: UpdateGoalSchema,
})

// Query parameter schemas
export const MetricQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  category: z.string().optional(),
  isArchived: z.boolean().optional(),
  type: MetricTypeSchema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
})

export const HabitQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  category: z.string().optional(),
  isArchived: z.boolean().optional(),
  frequencyType: HabitFrequencyTypeSchema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
})

export const GoalQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  targetType: EntryTypeSchema.optional(),
  targetId: z.string().uuid().optional(),
  isActive: z.boolean().optional(),
  period: GoalPeriodSchema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
})

export const EntryQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  entryType: EntryTypeSchema.optional(),
  targetId: z.string().uuid().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  limit: z.number().int().min(1).max(1000).optional(),
  offset: z.number().int().min(0).optional(),
})

// Stats query schemas
export const StatsQuerySchema = z.object({
  userId: z.string().uuid(),
  period: z.enum(['day', 'week', 'month', 'year', 'all']),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  targetType: EntryTypeSchema.optional(),
  targetId: z.string().uuid().optional(),
})

// Export type inference helpers
export type CreateMetricInput = z.infer<typeof CreateMetricSchema>
export type UpdateMetricInput = z.infer<typeof UpdateMetricSchema>
export type CreateHabitInput = z.infer<typeof CreateHabitSchema>
export type UpdateHabitInput = z.infer<typeof UpdateHabitSchema>
export type CreateGoalInput = z.infer<typeof CreateGoalSchema>
export type UpdateGoalInput = z.infer<typeof UpdateGoalSchema>
export type CreateEntryInput = z.infer<typeof CreateEntrySchema>
export type UpdateEntryInput = z.infer<typeof UpdateEntrySchema>

// Helper function to validate and transform frequency days array to bitmask
export function frequencyDaysToBitmask(days?: WeekDay[]): number | null {
  if (!days || days.length === 0) return null
  return days.reduce((mask, day) => mask | day, 0)
}

// Helper function to validate dates
export function validateDateRange(startDate?: Date, endDate?: Date): boolean {
  if (!startDate || !endDate) return true
  return endDate > startDate
}

// Helper function to validate goal target value based on operator
export function validateGoalTarget(
  operator: z.infer<typeof GoalOperatorSchema>,
  targetValue: number,
  currentValue: number
): boolean {
  switch (operator) {
    case 'gte':
      return targetValue > 0 // Must be a positive target
    case 'lte':
      return targetValue >= 0 // Can be zero or positive
    case 'eq':
      return targetValue >= 0 // Can be zero or positive
    default:
      return false
  }
}

// Export all schemas for use in API routes
export const Validators = {
  // Metrics
  CreateMetric: CreateMetricSchema,
  UpdateMetric: UpdateMetricSchema,
  QueryMetrics: MetricQuerySchema,
  
  // Habits
  CreateHabit: CreateHabitSchema,
  UpdateHabit: UpdateHabitSchema,
  QueryHabits: HabitQuerySchema,
  
  // Goals
  CreateGoal: CreateGoalSchema,
  UpdateGoal: UpdateGoalSchema,
  QueryGoals: GoalQuerySchema,
  
  // Entries
  CreateEntry: CreateEntrySchema,
  UpdateEntry: UpdateEntrySchema,
  QueryEntries: EntryQuerySchema,
  BatchCreateEntries: BatchCreateEntriesSchema,
  
  // Stats
  QueryStats: StatsQuerySchema,
  
  // Configs
  MetricConfig: MetricConfigSchema,
  ScaleConfig: ScaleConfigSchema,
  DurationConfig: DurationConfigSchema,
  BinaryConfig: BinaryConfigSchema,
  NumericConfig: NumericConfigSchema,
} as const