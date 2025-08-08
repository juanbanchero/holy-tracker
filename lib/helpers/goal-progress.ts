import type { Goal, Metric, Habit, Entry } from '@/lib/types/entities'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns'

/**
 * Calculate goal progress based on linked metrics and habits
 */
export function calculateGoalProgress(
  goal: Goal & { linkedMetricIds?: string[], linkedHabitIds?: string[] },
  entries: Entry[],
  metrics: Metric[],
  habits: Habit[]
): { currentValue: number; progressPercentage: number; isAchieved: boolean } {
  const now = new Date()
  let periodStart: Date
  let periodEnd: Date
  
  // Determine the period range
  switch (goal.period) {
    case 'daily':
      periodStart = new Date(now.setHours(0, 0, 0, 0))
      periodEnd = new Date(now.setHours(23, 59, 59, 999))
      break
    case 'weekly':
      periodStart = startOfWeek(now, { weekStartsOn: 1 }) // Monday
      periodEnd = endOfWeek(now, { weekStartsOn: 1 })
      break
    case 'monthly':
      periodStart = startOfMonth(now)
      periodEnd = endOfMonth(now)
      break
    default:
      periodStart = now
      periodEnd = now
  }
  
  let currentValue = 0
  
  // Calculate from primary target
  const primaryEntries = entries.filter(entry => {
    const entryDate = typeof entry.date === 'string' ? parseISO(entry.date) : entry.date
    return entry.targetId === goal.targetId && 
           isWithinInterval(entryDate, { start: periodStart, end: periodEnd })
  })
  
  if (goal.targetType === 'metric') {
    // Sum or average metric values
    currentValue = primaryEntries.reduce((sum, entry) => {
      return sum + parseFloat(entry.value)
    }, 0)
    
    // For daily goals with metrics, take the average
    if (goal.period === 'daily' && primaryEntries.length > 0) {
      currentValue = currentValue / primaryEntries.length
    }
  } else if (goal.targetType === 'habit') {
    // Count habit completions
    currentValue = primaryEntries.filter(entry => parseFloat(entry.value) > 0).length
  }
  
  // Add values from linked metrics
  if (goal.linkedMetricIds && goal.linkedMetricIds.length > 0) {
    const linkedMetricEntries = entries.filter(entry => {
      const entryDate = typeof entry.date === 'string' ? parseISO(entry.date) : entry.date
      return goal.linkedMetricIds!.includes(entry.targetId) && 
             entry.entryType === 'metric' &&
             isWithinInterval(entryDate, { start: periodStart, end: periodEnd })
    })
    
    const linkedSum = linkedMetricEntries.reduce((sum, entry) => {
      return sum + parseFloat(entry.value)
    }, 0)
    
    currentValue += linkedSum
  }
  
  // Add values from linked habits
  if (goal.linkedHabitIds && goal.linkedHabitIds.length > 0) {
    const linkedHabitEntries = entries.filter(entry => {
      const entryDate = typeof entry.date === 'string' ? parseISO(entry.date) : entry.date
      return goal.linkedHabitIds!.includes(entry.targetId) && 
             entry.entryType === 'habit' &&
             parseFloat(entry.value) > 0 &&
             isWithinInterval(entryDate, { start: periodStart, end: periodEnd })
    })
    
    currentValue += linkedHabitEntries.length
  }
  
  // Calculate progress percentage
  const targetValue = parseFloat(goal.targetValue)
  let progressPercentage = 0
  
  if (goal.operator === 'lte') {
    // For "less than" goals, invert the progress
    if (currentValue <= targetValue) {
      progressPercentage = 100
    } else if (targetValue === 0) {
      progressPercentage = 0
    } else {
      progressPercentage = Math.max(0, (1 - (currentValue - targetValue) / targetValue) * 100)
    }
  } else {
    // For "greater than" and "equal" goals
    if (targetValue === 0) {
      progressPercentage = currentValue > 0 ? 100 : 0
    } else {
      progressPercentage = Math.min(100, (currentValue / targetValue) * 100)
    }
  }
  
  // Check if goal is achieved
  let isAchieved = false
  switch (goal.operator) {
    case 'gte':
      isAchieved = currentValue >= targetValue
      break
    case 'lte':
      isAchieved = currentValue <= targetValue
      break
    case 'eq':
      isAchieved = Math.abs(currentValue - targetValue) < 0.01
      break
  }
  
  return {
    currentValue,
    progressPercentage: Math.round(progressPercentage),
    isAchieved
  }
}

/**
 * Get a human-readable description of goal progress calculation
 */
export function getProgressDescription(
  goal: Goal & { linkedMetricIds?: string[], linkedHabitIds?: string[] },
  metrics: Metric[],
  habits: Habit[]
): string {
  const parts: string[] = []
  
  // Add primary target
  if (goal.targetType === 'metric') {
    const metric = metrics.find(m => m.id === goal.targetId)
    if (metric) parts.push(metric.name)
  } else {
    const habit = habits.find(h => h.id === goal.targetId)
    if (habit) parts.push(habit.name)
  }
  
  // Add linked metrics
  if (goal.linkedMetricIds && goal.linkedMetricIds.length > 0) {
    const linkedMetrics = metrics.filter(m => goal.linkedMetricIds!.includes(m.id))
    linkedMetrics.forEach(m => parts.push(m.name))
  }
  
  // Add linked habits
  if (goal.linkedHabitIds && goal.linkedHabitIds.length > 0) {
    const linkedHabits = habits.filter(h => goal.linkedHabitIds!.includes(h.id))
    linkedHabits.forEach(h => parts.push(h.name))
  }
  
  if (parts.length === 0) return 'Sin vínculos'
  if (parts.length === 1) return parts[0]
  if (parts.length === 2) return `${parts[0]} + ${parts[1]}`
  
  return `${parts[0]} + ${parts.length - 1} más`
}