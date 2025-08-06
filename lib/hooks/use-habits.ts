'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useHabitStore } from '@/lib/stores/habit-store'
import type { Habit, NewHabit, HabitCompletion } from '@/lib/db/schema'

const supabase = createClient()

export function useHabits() {
  const setHabits = useHabitStore((state) => state.setHabits)
  
  return useQuery({
    queryKey: ['habits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      const habits = data as Habit[]
      setHabits(habits)
      return habits
    },
  })
}

export function useCreateHabit() {
  const queryClient = useQueryClient()
  const addHabit = useHabitStore((state) => state.addHabit)
  
  return useMutation({
    mutationFn: async (habit: Omit<NewHabit, 'userId'>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')
      
      const { data, error } = await supabase
        .from('habits')
        .insert({ ...habit, userId: user.id })
        .select()
        .single()
      
      if (error) throw error
      return data as Habit
    },
    onSuccess: (data) => {
      addHabit(data)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useUpdateHabit() {
  const queryClient = useQueryClient()
  const updateHabit = useHabitStore((state) => state.updateHabit)
  
  return useMutation({
    mutationFn: async ({ id, ...habit }: Partial<Habit> & { id: string }) => {
      const { data, error } = await supabase
        .from('habits')
        .update(habit)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data as Habit
    },
    onSuccess: (data) => {
      updateHabit(data.id, data)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useDeleteHabit() {
  const queryClient = useQueryClient()
  const deleteHabit = useHabitStore((state) => state.deleteHabit)
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return id
    },
    onSuccess: (id) => {
      deleteHabit(id)
      queryClient.invalidateQueries({ queryKey: ['habits'] })
    },
  })
}

export function useHabitCompletions(habitId: string, startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['completions', habitId, startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('habit_completions')
        .select('*')
        .eq('habit_id', habitId)
        .gte('date', startDate)
        .lte('date', endDate)
      
      if (error) throw error
      return data as HabitCompletion[]
    },
    enabled: !!habitId,
  })
}

export function useToggleCompletion() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ 
      habitId, 
      date, 
      value 
    }: { 
      habitId: string
      date: string
      value: number 
    }) => {
      // Check if completion exists
      const { data: existing } = await supabase
        .from('habit_completions')
        .select('id')
        .eq('habit_id', habitId)
        .eq('date', date)
        .single()
      
      if (existing) {
        // Update existing completion
        const { data, error } = await supabase
          .from('habit_completions')
          .update({ value })
          .eq('id', existing.id)
          .select()
          .single()
        
        if (error) throw error
        return data
      } else {
        // Create new completion
        const { data, error } = await supabase
          .from('habit_completions')
          .insert({ habit_id: habitId, date, value })
          .select()
          .single()
        
        if (error) throw error
        return data
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['completions'] })
    },
  })
}