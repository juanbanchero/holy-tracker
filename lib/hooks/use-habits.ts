import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { 
  Habit, 
  HabitWithStats,
  CreateHabitInput, 
  UpdateHabitInput,
  Entry
} from '@/lib/types/entities'
import { shouldHabitBeDoneOn, daysToMask } from '@/lib/types/entities'
import { format, startOfDay, endOfDay, differenceInDays, isToday } from 'date-fns'
import { useHabitsStore } from '@/lib/stores/habits-store'

// Fetch all user habits
export function useHabits() {
  const supabase = createClient()
  const setHabits = useHabitsStore(state => state.setHabits)

  return useQuery({
    queryKey: ['habits'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('habits_v2')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true })

      if (error) throw error
      
      const habits = (data || []) as Habit[]
      setHabits(habits)
      return habits
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Create a new habit
export function useCreateHabit() {
  const queryClient = useQueryClient()
  const supabase = createClient()
  const addHabit = useHabitsStore(state => state.addHabit)

  return useMutation({
    mutationFn: async (input: CreateHabitInput) => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')

        const { frequencyDays, ...habitData } = input
        const frequencyDaysMask = frequencyDays ? daysToMask(frequencyDays) : null

        const { data, error } = await supabase
          .from('habits_v2')
          .insert({
            ...habitData,
            frequency_days: frequencyDaysMask,
            user_id: user.id,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creating habit:', error)
          throw error
        }
        return data as Habit
      } catch (error) {
        console.error('Failed to create habit:', error)
        throw error
      }
    },
    onSuccess: (habit) => {
      addHabit(habit)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
    onError: (error) => {
      console.error('Mutation error:', error)
    },
  })
}

// Update an existing habit
export function useUpdateHabit() {
  const queryClient = useQueryClient()
  const supabase = createClient()
  const updateHabit = useHabitsStore(state => state.updateHabit)

  return useMutation({
    mutationFn: async ({ id, ...input }: UpdateHabitInput & { id: string }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { frequencyDays, ...habitData } = input
      const updateData: any = {
        ...habitData,
        updated_at: new Date().toISOString(),
      }
      
      if (frequencyDays !== undefined) {
        updateData.frequency_days = frequencyDays ? daysToMask(frequencyDays) : null
      }

      const { data, error } = await supabase
        .from('habits_v2')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error
      return data as Habit
    },
    onSuccess: (habit) => {
      updateHabit(habit.id, habit)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

// Delete a habit
export function useDeleteHabit() {
  const queryClient = useQueryClient()
  const supabase = createClient()
  const removeHabit = useHabitsStore(state => state.removeHabit)

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Soft delete by archiving
      const { error } = await supabase
        .from('habits_v2')
        .update({ is_archived: true })
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
    },
    onSuccess: (_, id) => {
      removeHabit(id)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

// Fetch habit entries for a date range
export function useHabitEntries(
  habitId: string | null,
  startDate: Date | null,
  endDate: Date | null
) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['habit-entries', habitId, startDate?.toISOString(), endDate?.toISOString()],
    queryFn: async () => {
      if (!habitId || !startDate || !endDate) return []

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .eq('target_id', habitId)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
        .order('date', { ascending: false })

      if (error) throw error
      return (data || []) as Entry[]
    },
    enabled: !!habitId && !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Mark habit as completed
export function useCompleteHabit() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ 
      habitId, 
      completed = true, 
      date = new Date() 
    }: { 
      habitId: string
      completed?: boolean
      date?: Date
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const dateStr = format(date, 'yyyy-MM-dd')

      if (completed) {
        // Create or update entry
        const { data, error } = await supabase
          .from('entries')
          .upsert({
            user_id: user.id,
            entry_type: 'habit',
            target_id: habitId,
            date: dateStr,
            value: '1',
          }, {
            onConflict: 'user_id,entry_type,target_id,date',
          })
          .select()
          .single()

        if (error) throw error
        return data as Entry
      } else {
        // Delete entry
        const { error } = await supabase
          .from('entries')
          .delete()
          .eq('user_id', user.id)
          .eq('entry_type', 'habit')
          .eq('target_id', habitId)
          .eq('date', dateStr)

        if (error) throw error
        return null
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habit-entries'] })
      queryClient.invalidateQueries({ queryKey: ['today-entries'] })
      queryClient.invalidateQueries({ queryKey: ['week-entries'] })
      queryClient.invalidateQueries({ queryKey: ['habits-with-stats'] })
    },
    onMutate: async ({ habitId, completed = true, date = new Date() }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['today-entries'] })
      
      const previousEntries = queryClient.getQueryData(['today-entries'])
      const dateStr = format(date, 'yyyy-MM-dd')
      
      queryClient.setQueryData(['today-entries'], (old: Entry[] = []) => {
        if (completed) {
          const existingIndex = old.findIndex(
            e => e.targetId === habitId && e.entryType === 'habit' && e.date === dateStr
          )
          
          if (existingIndex >= 0) {
            return old
          }
          
          return [...old, {
            id: `temp-${Date.now()}`,
            userId: '',
            entryType: 'habit' as const,
            targetId: habitId,
            date: dateStr,
            value: '1',
            note: null,
            createdAt: new Date().toISOString(),
          }]
        } else {
          return old.filter(
            e => !(e.targetId === habitId && e.entryType === 'habit' && e.date === dateStr)
          )
        }
      })
      
      return { previousEntries }
    },
    onError: (_, __, context) => {
      if (context?.previousEntries) {
        queryClient.setQueryData(['today-entries'], context.previousEntries)
      }
    },
  })
}

// Calculate streak for a habit
function calculateStreak(entries: Entry[]): { current: number; longest: number } {
  if (entries.length === 0) return { current: 0, longest: 0 }

  const sortedDates = entries
    .map(e => new Date(e.date))
    .sort((a, b) => b.getTime() - a.getTime())

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 1
  
  // Check if today or yesterday is in the entries for current streak
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  const mostRecent = sortedDates[0]
  const daysSinceMostRecent = differenceInDays(today, mostRecent)
  
  // If most recent is not today or yesterday, current streak is 0
  if (daysSinceMostRecent > 1) {
    currentStreak = 0
  } else {
    // Calculate current streak
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const dayDiff = differenceInDays(sortedDates[i], sortedDates[i + 1])
      if (dayDiff === 1) {
        tempStreak++
      } else {
        break
      }
    }
    currentStreak = tempStreak
  }

  // Calculate longest streak
  tempStreak = 1
  for (let i = 0; i < sortedDates.length - 1; i++) {
    const dayDiff = differenceInDays(sortedDates[i], sortedDates[i + 1])
    if (dayDiff === 1) {
      tempStreak++
    } else {
      longestStreak = Math.max(longestStreak, tempStreak)
      tempStreak = 1
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak)

  return { current: currentStreak, longest: longestStreak }
}

// Get all completions for a specific date
export function useAllCompletions(date: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['completions', 'all', date],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .eq('date', date)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      // Map to expected format for compatibility
      return (data || []).map(entry => ({
        id: entry.id,
        habitId: entry.target_id,
        date: entry.date,
        value: entry.value,
        emojiValue: entry.note, // Store emoji in note for compatibility
        completionCount: parseInt(entry.value) || 0,
        createdAt: entry.created_at,
      }))
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// Toggle habit completion (alias for useCompleteHabit for compatibility)
export function useToggleCompletion() {
  return useCompleteHabit()
}

// Get today's entries
export function useTodayEntries() {
  const today = format(new Date(), 'yyyy-MM-dd')
  return useAllCompletions(today)
}

// Get week's entries
export function useWeekEntries(startDate: Date, endDate: Date) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['week-entries', format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd')],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
        .order('date', { ascending: false })

      if (error) throw error
      return (data || []) as Entry[]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Get week completions for all habits
export function useWeekCompletions() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ['week-completions'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      
      const today = new Date()
      const sevenDaysAgo = new Date(today)
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
      
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .gte('date', format(sevenDaysAgo, 'yyyy-MM-dd'))
        .lte('date', format(today, 'yyyy-MM-dd'))
        .order('date', { ascending: true })
      
      if (error) throw error
      
      return (data || []).map(entry => ({
        habitId: entry.target_id,
        date: entry.date,
        value: entry.value,
        completedAt: entry.created_at
      }))
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Get habits with statistics
export function useHabitsWithStats() {
  const { data: habits = [] } = useHabits()
  const supabase = createClient()

  return useQuery({
    queryKey: ['habits-with-stats', habits.map(h => h.id)],
    queryFn: async () => {
      if (habits.length === 0) return []

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get last 30 days of entries for all habits
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: entries, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_type', 'habit')
        .in('target_id', habits.map(h => h.id))
        .gte('date', format(thirtyDaysAgo, 'yyyy-MM-dd'))
        .order('date', { ascending: false })

      if (error) throw error

      // Calculate stats for each habit
      const habitsWithStats: HabitWithStats[] = habits.map(habit => {
        const habitEntries = (entries || []).filter(e => e.target_id === habit.id)
        const streaks = calculateStreak(habitEntries)
        
        // Calculate completion rate for the period
        const daysInPeriod = 30
        const completions = habitEntries.length
        const expectedCompletions = habit.frequencyType === 'daily' 
          ? daysInPeriod 
          : habit.frequencyType === 'weekly'
          ? Math.floor(daysInPeriod / 7) * habit.frequencyTarget
          : habit.frequencyTarget // monthly
        
        const completionRate = expectedCompletions > 0 
          ? (completions / expectedCompletions) * 100 
          : 0

        const todayEntry = habitEntries.find(e => e.date === format(new Date(), 'yyyy-MM-dd'))
        const lastCompletedEntry = habitEntries[0]

        return {
          ...habit,
          currentStreak: streaks.current,
          longestStreak: streaks.longest,
          completionRate: Math.min(100, completionRate),
          lastCompletedDate: lastCompletedEntry?.date,
          isCompletedToday: !!todayEntry,
        }
      })

      return habitsWithStats
    },
    enabled: habits.length > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}