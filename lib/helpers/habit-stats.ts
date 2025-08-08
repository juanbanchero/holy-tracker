import { startOfWeek, endOfWeek, isAfter, isBefore, isToday, differenceInDays, format } from 'date-fns'
import { es } from 'date-fns/locale'

interface HabitCompletion {
  date: string
  value: string | number
  completionCount?: number
  completion_count?: number
}

interface Habit {
  id: string
  name: string
  type: string
  frequencyType?: 'daily' | 'weekly' | 'custom'
  frequencyTarget?: number
  config?: any
}

/**
 * Get the start and end of the current week (Monday to Sunday)
 */
export function getCurrentWeek() {
  const now = new Date()
  const start = startOfWeek(now, { weekStartsOn: 1 }) // Monday
  const end = endOfWeek(now, { weekStartsOn: 1 }) // Sunday
  return { start, end }
}

/**
 * Get custom frequency days as an array of weekday numbers (0-6, where 0 is Sunday)
 */
export function getCustomFrequencyDays(frequencyTarget: number): number[] {
  // Parse frequencyTarget as a bitmask for custom days
  // Bit 0 = Sunday, Bit 1 = Monday, etc.
  const days: number[] = []
  for (let i = 0; i < 7; i++) {
    if (frequencyTarget & (1 << i)) {
      days.push(i)
    }
  }
  return days
}

/**
 * Calculate how many times a habit should be completed this week
 */
export function getWeeklyTarget(habit: Habit): number {
  const frequencyType = habit.frequencyType || 'daily'
  const frequencyTarget = habit.frequencyTarget || 1
  
  switch (frequencyType) {
    case 'daily':
      return 7 // Every day of the week
    case 'weekly':
      return frequencyTarget // X times per week
    case 'custom':
      return getCustomFrequencyDays(frequencyTarget).length // Number of selected days
    default:
      return 7
  }
}

/**
 * Calculate how many completions are expected by today
 */
export function getExpectedCompletionsByToday(habit: Habit): number {
  const frequencyType = habit.frequencyType || 'daily'
  const frequencyTarget = habit.frequencyTarget || 1
  const { start } = getCurrentWeek()
  const today = new Date()
  const daysPassed = differenceInDays(today, start) + 1 // Include today
  
  switch (frequencyType) {
    case 'daily':
      return daysPassed
    case 'weekly':
      // Distribute evenly across the week
      return Math.floor((frequencyTarget * daysPassed) / 7)
    case 'custom':
      const customDays = getCustomFrequencyDays(frequencyTarget)
      let expectedDays = 0
      for (let i = 0; i < daysPassed; i++) {
        const checkDate = new Date(start)
        checkDate.setDate(checkDate.getDate() + i)
        if (customDays.includes(checkDate.getDay())) {
          expectedDays++
        }
      }
      return expectedDays
    default:
      return daysPassed
  }
}

/**
 * Get completions for the current week
 */
export function getWeeklyCompletions(completions: HabitCompletion[]): HabitCompletion[] {
  const { start, end } = getCurrentWeek()
  return completions.filter(c => {
    const date = new Date(c.date)
    return !isBefore(date, start) && !isAfter(date, end)
  })
}

/**
 * Calculate completion count for the current week
 */
export function getWeeklyCompletionCount(completions: HabitCompletion[]): number {
  const weeklyCompletions = getWeeklyCompletions(completions)
  return weeklyCompletions.filter(c => {
    const value = typeof c.value === 'string' ? parseFloat(c.value) : c.value
    return value > 0
  }).length
}

/**
 * Calculate weekly completion rate (0-1)
 */
export function getWeeklyCompletionRate(habit: Habit, completions: HabitCompletion[]): number {
  const target = getWeeklyTarget(habit)
  if (target === 0) return 1
  
  const completed = getWeeklyCompletionCount(completions)
  return Math.min(1, completed / target)
}

/**
 * Check if habit is on track for weekly goal
 */
export function isOnTrackForWeeklyGoal(habit: Habit, completions: HabitCompletion[]): boolean {
  const expected = getExpectedCompletionsByToday(habit)
  const completed = getWeeklyCompletionCount(completions)
  return completed >= expected
}

/**
 * Calculate days until next required completion
 */
export function getDaysUntilNextRequired(habit: Habit, completions: HabitCompletion[]): number | null {
  const frequencyType = habit.frequencyType || 'daily'
  const frequencyTarget = habit.frequencyTarget || 1
  
  // For daily habits, always return 0 if not completed today
  if (frequencyType === 'daily') {
    const todayCompletion = completions.find(c => c.date === format(new Date(), 'yyyy-MM-dd'))
    return todayCompletion ? null : 0
  }
  
  // For weekly habits
  if (frequencyType === 'weekly') {
    const weeklyCount = getWeeklyCompletionCount(completions)
    if (weeklyCount >= frequencyTarget) {
      return null // Already met weekly goal
    }
    
    // Calculate based on even distribution
    const { start, end } = getCurrentWeek()
    const daysLeft = differenceInDays(end, new Date())
    const completionsNeeded = frequencyTarget - weeklyCount
    
    if (daysLeft === 0) return 0 // Last day of week
    return Math.floor(daysLeft / completionsNeeded)
  }
  
  // For custom frequency
  if (frequencyType === 'custom') {
    const customDays = getCustomFrequencyDays(frequencyTarget)
    const today = new Date()
    
    // Check if today is a scheduled day
    if (customDays.includes(today.getDay())) {
      const todayCompletion = completions.find(c => c.date === format(today, 'yyyy-MM-dd'))
      if (!todayCompletion) return 0
    }
    
    // Find next scheduled day
    for (let i = 1; i <= 7; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(checkDate.getDate() + i)
      if (customDays.includes(checkDate.getDay())) {
        return i
      }
    }
  }
  
  return null
}

/**
 * Get completion pattern for the week (for visualization)
 */
export function getWeeklyPattern(habit: Habit, completions: HabitCompletion[]): boolean[] {
  const { start } = getCurrentWeek()
  const pattern: boolean[] = []
  
  for (let i = 0; i < 7; i++) {
    const checkDate = new Date(start)
    checkDate.setDate(checkDate.getDate() + i)
    const dateStr = format(checkDate, 'yyyy-MM-dd')
    
    const completion = completions.find(c => c.date === dateStr)
    const value = completion ? (typeof completion.value === 'string' ? parseFloat(completion.value) : completion.value) : 0
    pattern.push(value > 0)
  }
  
  return pattern
}

/**
 * Get frequency display text in Spanish
 */
export function getFrequencyDisplayText(habit: Habit): string {
  const frequencyType = habit.frequencyType || 'daily'
  const frequencyTarget = habit.frequencyTarget || 1
  
  switch (frequencyType) {
    case 'daily':
      return 'Diario'
    case 'weekly':
      return frequencyTarget === 1 ? '1x/semana' : `${frequencyTarget}x/semana`
    case 'custom':
      const days = getCustomFrequencyDays(frequencyTarget)
      if (days.length === 7) return 'Diario'
      if (days.length === 0) return 'Sin frecuencia'
      
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
      return days.map(d => dayNames[d]).join('/')
    default:
      return 'Diario'
  }
}

/**
 * Check if today is a scheduled day for the habit
 */
export function isTodayScheduled(habit: Habit): boolean {
  const frequencyType = habit.frequencyType || 'daily'
  const frequencyTarget = habit.frequencyTarget || 1
  
  switch (frequencyType) {
    case 'daily':
      return true
    case 'weekly':
      // For weekly targets, every day is potentially a completion day
      return true
    case 'custom':
      const today = new Date().getDay()
      const customDays = getCustomFrequencyDays(frequencyTarget)
      return customDays.includes(today)
    default:
      return true
  }
}

/**
 * Get streak for a habit
 */
export function getStreak(completions: HabitCompletion[]): number {
  if (!completions || completions.length === 0) return 0
  
  let streak = 0
  const sortedCompletions = [...completions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (const completion of sortedCompletions) {
    const completionDate = new Date(completion.date)
    completionDate.setHours(0, 0, 0, 0)
    
    const daysDiff = Math.floor((today.getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysDiff === streak) {
      const value = typeof completion.value === 'string' ? parseFloat(completion.value) : completion.value
      if (value > 0) {
        streak++
      } else {
        break
      }
    } else {
      break
    }
  }
  
  return streak
}

/**
 * Get progress status for weekly goals
 */
export function getWeeklyProgressStatus(habit: Habit, completions: HabitCompletion[]): 'ahead' | 'on-track' | 'behind' | 'completed' {
  const target = getWeeklyTarget(habit)
  const completed = getWeeklyCompletionCount(completions)
  const expected = getExpectedCompletionsByToday(habit)
  
  if (completed >= target) return 'completed'
  if (completed > expected) return 'ahead'
  if (completed >= expected) return 'on-track'
  return 'behind'
}

/**
 * Convert days array to bitmask for storage
 */
export function daysArrayToBitmask(days: number[]): number {
  let bitmask = 0
  for (const day of days) {
    bitmask |= (1 << day)
  }
  return bitmask
}

/**
 * Get color based on progress status
 */
export function getProgressColor(status: 'ahead' | 'on-track' | 'behind' | 'completed'): string {
  switch (status) {
    case 'completed':
      return 'text-green-500'
    case 'ahead':
      return 'text-blue-500'
    case 'on-track':
      return 'text-yellow-500'
    case 'behind':
      return 'text-red-500'
    default:
      return 'text-zinc-500'
  }
}