import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { Entry, EntryWithTarget, Metric, Habit } from '@/lib/types/entities'
import { format, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns'

// Fetch today's entries
export function useTodayEntries() {
  const supabase = createClient()
  const today = new Date()

  return useQuery({
    queryKey: ['today-entries'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const todayStr = format(today, 'yyyy-MM-dd')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', todayStr)
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data || []) as Entry[]
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  })
}

// Fetch entries for the current week
export function useWeekEntries() {
  const supabase = createClient()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }) // Monday
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })

  return useQuery({
    queryKey: ['week-entries'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', format(weekStart, 'yyyy-MM-dd'))
        .lte('date', format(weekEnd, 'yyyy-MM-dd'))
        .order('date', { ascending: false })
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data || []) as Entry[]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Fetch entries for a custom date range
export function useEntriesByDateRange(startDate: Date | null, endDate: Date | null) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['entries-by-range', startDate?.toISOString(), endDate?.toISOString()],
    queryFn: async () => {
      if (!startDate || !endDate) return []

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
        .order('date', { ascending: false })
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data || []) as Entry[]
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Fetch today's entries with their targets (metrics/habits)
export function useTodayEntriesWithTargets() {
  const supabase = createClient()
  const { data: entries = [] } = useTodayEntries()

  return useQuery({
    queryKey: ['today-entries-with-targets', entries.map(e => e.id)],
    queryFn: async () => {
      if (entries.length === 0) return []

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get unique target IDs by type
      const metricIds = entries
        .filter(e => e.entryType === 'metric')
        .map(e => e.targetId)
        .filter((id, index, self) => self.indexOf(id) === index)

      const habitIds = entries
        .filter(e => e.entryType === 'habit')
        .map(e => e.targetId)
        .filter((id, index, self) => self.indexOf(id) === index)

      // Fetch metrics and habits in parallel
      const promises: any[] = []
      
      if (metricIds.length > 0) {
        promises.push(
          supabase
            .from('metrics')
            .select('*')
            .in('id', metricIds)
        )
      }

      if (habitIds.length > 0) {
        promises.push(
          supabase
            .from('habits_v2')
            .select('*')
            .in('id', habitIds)
        )
      }

      const results = await Promise.all(promises)
      
      let metrics: Metric[] = []
      let habits: Habit[] = []
      
      if (metricIds.length > 0 && results[0]) {
        if (results[0].error) throw results[0].error
        metrics = results[0].data || []
      }
      
      if (habitIds.length > 0) {
        const habitsResult = metricIds.length > 0 ? results[1] : results[0]
        if (habitsResult) {
          if (habitsResult.error) throw habitsResult.error
          habits = habitsResult.data || []
        }
      }

      // Create lookup maps
      const metricsMap = new Map(metrics.map(m => [m.id, m]))
      const habitsMap = new Map(habits.map(h => [h.id, h]))

      // Combine entries with their targets
      const entriesWithTargets: EntryWithTarget[] = entries.map(entry => {
        const target = entry.entryType === 'metric'
          ? metricsMap.get(entry.targetId)
          : habitsMap.get(entry.targetId)

        return {
          ...entry,
          target: target || ({} as any), // Fallback if target not found
        }
      })

      return entriesWithTargets
    },
    enabled: entries.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// Get entry statistics for a period
export function useEntryStats(period: 'day' | 'week' | 'month' = 'week') {
  const supabase = createClient()

  return useQuery({
    queryKey: ['entry-stats', period],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const now = new Date()
      let startDate: Date
      let endDate = now

      switch (period) {
        case 'day':
          startDate = startOfDay(now)
          endDate = endOfDay(now)
          break
        case 'week':
          startDate = startOfWeek(now, { weekStartsOn: 1 })
          endDate = endOfWeek(now, { weekStartsOn: 1 })
          break
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
          break
      }

      const { data: entries, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))

      if (error) throw error

      // Calculate statistics
      const totalEntries = entries?.length || 0
      const metricEntries = entries?.filter(e => e.entryType === 'metric').length || 0
      const habitEntries = entries?.filter(e => e.entryType === 'habit').length || 0
      
      // Count unique days with entries
      const uniqueDays = new Set(entries?.map(e => e.date)).size
      
      // Count unique targets
      const uniqueMetrics = new Set(
        entries?.filter(e => e.entryType === 'metric').map(e => e.targetId)
      ).size
      const uniqueHabits = new Set(
        entries?.filter(e => e.entryType === 'habit').map(e => e.targetId)
      ).size

      return {
        totalEntries,
        metricEntries,
        habitEntries,
        uniqueDays,
        uniqueMetrics,
        uniqueHabits,
        period,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}