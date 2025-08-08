'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { format, startOfDay, endOfDay, subDays, differenceInDays } from 'date-fns'

const supabase = createClient()

export interface DailySummary {
  date: string
  completedHabits: number
  totalHabits: number
  loggedMetrics: number
  totalMetrics: number
  completionRate: number
}

export interface StreakInfo {
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
}

// Calculate streak from entries
function calculateStreakFromEntries(entries: any[]): StreakInfo {
  if (entries.length === 0) {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null }
  }

  // Sort entries by date (newest first)
  const sortedEntries = entries.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  // Group entries by date
  const dateMap = new Map<string, number>()
  sortedEntries.forEach(entry => {
    const date = entry.date
    dateMap.set(date, (dateMap.get(date) || 0) + 1)
  })

  const dates = Array.from(dateMap.keys()).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  )

  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null }
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')
  
  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0
  let lastDate: Date | null = null

  // Calculate current streak
  if (dates[0] === today || dates[0] === yesterday) {
    tempStreak = 1
    lastDate = new Date(dates[0])
    
    for (let i = 1; i < dates.length; i++) {
      const currentDate = new Date(dates[i])
      const daysDiff = differenceInDays(lastDate!, currentDate)
      
      if (daysDiff === 1) {
        tempStreak++
        lastDate = currentDate
      } else {
        break
      }
    }
    currentStreak = tempStreak
  }

  // Calculate longest streak
  tempStreak = 1
  lastDate = new Date(dates[0])
  
  for (let i = 1; i < dates.length; i++) {
    const currentDate = new Date(dates[i])
    const daysDiff = differenceInDays(lastDate!, currentDate)
    
    if (daysDiff === 1) {
      tempStreak++
      lastDate = currentDate
    } else {
      longestStreak = Math.max(longestStreak, tempStreak)
      tempStreak = 1
      lastDate = currentDate
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak, currentStreak)

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: dates[0]
  }
}

// Get overall streak across all habits
export function useOverallStreak() {
  return useQuery({
    queryKey: ['overall-streak'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get last 90 days of habit entries
      const ninetyDaysAgo = format(subDays(new Date(), 90), 'yyyy-MM-dd')
      
      const { data: entries, error } = await supabase
        .from('entries')
        .select('date, value')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .gte('date', ninetyDaysAgo)
        .gt('value', 0) // Only count completed habits
        .order('date', { ascending: false })

      if (error) throw error

      return calculateStreakFromEntries(entries || [])
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Get today's summary statistics
export function useTodaySummary() {
  return useQuery({
    queryKey: ['today-summary'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const today = format(new Date(), 'yyyy-MM-dd')

      // Get all habits
      const { data: habits, error: habitsError } = await supabase
        .from('habits_v2')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_archived', false)

      if (habitsError) throw habitsError

      // Get today's habit completions
      const { data: habitEntries, error: habitEntriesError } = await supabase
        .from('entries')
        .select('target_id')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .eq('date', today)
        .gt('value', 0)

      if (habitEntriesError) throw habitEntriesError

      // Get all metrics
      const { data: metrics, error: metricsError } = await supabase
        .from('metrics')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_archived', false)

      if (metricsError) throw metricsError

      // Get today's metric entries
      const { data: metricEntries, error: metricEntriesError } = await supabase
        .from('entries')
        .select('target_id')
        .eq('user_id', user.id)
        .eq('entry_type', 'metric')
        .eq('date', today)

      if (metricEntriesError) throw metricEntriesError

      const totalHabits = habits?.length || 0
      const completedHabits = habitEntries?.length || 0
      const totalMetrics = metrics?.length || 0
      const loggedMetrics = metricEntries?.length || 0

      return {
        date: today,
        completedHabits,
        totalHabits,
        loggedMetrics,
        totalMetrics,
        completionRate: totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0
      } as DailySummary
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// Get weekly summary for heat map
export function useWeeklySummary(weekStart: Date) {
  return useQuery({
    queryKey: ['weekly-summary', format(weekStart, 'yyyy-MM-dd')],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)

      // Get all entries for the week
      const { data: entries, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', format(weekStart, 'yyyy-MM-dd'))
        .lte('date', format(weekEnd, 'yyyy-MM-dd'))
        .order('date', { ascending: true })

      if (error) throw error

      // Get all habits and metrics for context
      const [habitsResult, metricsResult] = await Promise.all([
        supabase
          .from('habits_v2')
          .select('id')
          .eq('user_id', user.id)
          .eq('is_archived', false),
        supabase
          .from('metrics')
          .select('id')
          .eq('user_id', user.id)
          .eq('is_archived', false)
      ])

      const totalHabits = habitsResult.data?.length || 0
      const totalMetrics = metricsResult.data?.length || 0

      // Group entries by date
      const summaryByDate = new Map<string, DailySummary>()
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart)
        date.setDate(date.getDate() + i)
        const dateStr = format(date, 'yyyy-MM-dd')
        
        const dayEntries = entries?.filter(e => e.date === dateStr) || []
        const habitEntries = dayEntries.filter(e => e.entry_type === 'habit' && parseFloat(e.value) > 0)
        const metricEntries = dayEntries.filter(e => e.entry_type === 'metric')
        
        summaryByDate.set(dateStr, {
          date: dateStr,
          completedHabits: habitEntries.length,
          totalHabits,
          loggedMetrics: metricEntries.length,
          totalMetrics,
          completionRate: totalHabits > 0 ? (habitEntries.length / totalHabits) * 100 : 0
        })
      }

      return Array.from(summaryByDate.values())
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Get monthly activity for calendar view
export function useMonthlySummary(month: Date) {
  return useQuery({
    queryKey: ['monthly-summary', format(month, 'yyyy-MM')],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1)
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0)

      // Get all entries for the month
      const { data: entries, error } = await supabase
        .from('entries')
        .select('date, entry_type, value')
        .eq('user_id', user.id)
        .gte('date', format(monthStart, 'yyyy-MM-dd'))
        .lte('date', format(monthEnd, 'yyyy-MM-dd'))

      if (error) throw error

      // Group by date and calculate activity level
      const activityByDate = new Map<string, number>()
      
      entries?.forEach(entry => {
        const current = activityByDate.get(entry.date) || 0
        const value = entry.entry_type === 'habit' && parseFloat(entry.value) > 0 ? 1 : 0.5
        activityByDate.set(entry.date, current + value)
      })

      return activityByDate
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  })
}