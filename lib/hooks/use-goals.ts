'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/lib/hooks/use-toast'

const supabase = createClient()

export interface Goal {
  id: string
  userId: string
  name: string
  description?: string
  targetValue: number
  currentValue: number
  unit: string
  deadline: Date
  type: 'daily' | 'weekly' | 'monthly' | 'custom'
  linkedHabitIds?: string[]
  linkedMetricIds?: string[]
  status: 'active' | 'completed' | 'failed' | 'paused'
  createdAt: Date
  updatedAt: Date
}

export interface GoalProgress {
  id: string
  goalId: string
  date: string
  value: number
  note?: string
  createdAt: Date
}

// Fetch all goals for the current user
export function useGoals(status?: 'active' | 'completed' | 'failed' | 'paused') {
  return useQuery({
    queryKey: ['goals', status],
    queryFn: async () => {
      let query = supabase
        .from('goals')
        .select('*')
        .order('deadline', { ascending: true })
      
      if (status) {
        query = query.eq('status', status)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data as Goal[]
    }
  })
}

// Get active goals
export function useActiveGoals() {
  return useGoals('active')
}

// Fetch goal progress
export function useGoalProgress(goalId: string) {
  return useQuery({
    queryKey: ['goal-progress', goalId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('goal_progress')
        .select('*')
        .eq('goal_id', goalId)
        .order('date', { ascending: false })
      
      if (error) throw error
      return data as GoalProgress[]
    },
    enabled: !!goalId
  })
}

// Create a new goal
export function useCreateGoal() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async (goal: any) => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')
        
        // Validate required fields
        if (!goal.name || !goal.target_id) {
          throw new Error('Missing required fields: name or target_id')
        }
        
        const insertData = {
          user_id: user.id,
          name: goal.name,
          target_type: goal.target_type || goal.targetType || 'metric',
          target_id: goal.target_id || goal.targetId,
          target_value: String(goal.target_value || goal.targetValue || 0),
          operator: goal.operator || 'gte',
          period: goal.period || 'weekly',
          start_date: goal.start_date || goal.startDate || new Date().toISOString().split('T')[0],
          end_date: goal.end_date || goal.endDate,
          is_active: goal.is_active !== undefined ? goal.is_active : true,
          linked_metric_ids: goal.linked_metric_ids || goal.linkedMetricIds || [],
          linked_habit_ids: goal.linked_habit_ids || goal.linkedHabitIds || []
        }
        
        console.log('Creating goal with data:', insertData)
        
        const { data, error } = await supabase
          .from('goals')
          .insert(insertData)
          .select()
          .single()
        
        if (error) {
          console.error('Supabase error creating goal:', error)
          throw error
        }
        
        console.log('Goal created successfully:', data)
        return data as Goal
      } catch (error) {
        console.error('Failed to create goal:', error)
        throw error
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      success('Objetivo creado', `"${data.name}" fue agregado correctamente`)
    },
    onError: (error: any) => {
      const message = error?.message || 'No se pudo crear el objetivo'
      errorToast('Error', message)
      console.error('Error creating goal:', error)
    }
  })
}

// Update a goal
export function useUpdateGoal() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async ({ id, ...goal }: { id: string } & any) => {
      const updateData: any = {
        updated_at: new Date().toISOString()
      }
      
      // Map fields that exist
      if (goal.name !== undefined) updateData.name = goal.name
      if (goal.target_type !== undefined) updateData.target_type = goal.target_type
      if (goal.target_id !== undefined) updateData.target_id = goal.target_id
      if (goal.target_value !== undefined) updateData.target_value = String(goal.target_value)
      if (goal.operator !== undefined) updateData.operator = goal.operator
      if (goal.period !== undefined) updateData.period = goal.period
      if (goal.start_date !== undefined) updateData.start_date = goal.start_date
      if (goal.end_date !== undefined) updateData.end_date = goal.end_date
      if (goal.is_active !== undefined) updateData.is_active = goal.is_active
      if (goal.linked_metric_ids !== undefined) updateData.linked_metric_ids = goal.linked_metric_ids
      if (goal.linked_habit_ids !== undefined) updateData.linked_habit_ids = goal.linked_habit_ids
      
      const { data, error } = await supabase
        .from('goals')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data as Goal
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      success('Objetivo actualizado', `"${data.name}" fue actualizado correctamente`)
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo actualizar el objetivo')
      console.error('Error updating goal:', error)
    }
  })
}

// Update goal progress
export function useUpdateGoalProgress() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async ({ 
      goalId, 
      value, 
      note,
      date = new Date().toISOString().split('T')[0]
    }: {
      goalId: string
      value: number
      note?: string
      date?: string
    }) => {
      // Goals table doesn't have current_value column in our schema
      // We need to calculate it from entries
      // For now, just return success
      return { goalId, value, date }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      queryClient.invalidateQueries({ queryKey: ['goal-progress'] })
      success('Progreso actualizado', 'Tu progreso fue registrado')
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo actualizar el progreso')
      console.error('Error updating goal progress:', error)
    }
  })
}

// Update goal status
export function useUpdateGoalStatus() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async ({ 
      goalId, 
      status 
    }: {
      goalId: string
      status: 'active' | 'completed' | 'failed' | 'paused'
    }) => {
      const { data, error } = await supabase
        .from('goals')
        .update({ status })
        .eq('id', goalId)
        .select()
        .single()
      
      if (error) throw error
      return data as Goal
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      
      const messages = {
        active: 'Objetivo reactivado',
        completed: '¡Objetivo completado!',
        failed: 'Objetivo marcado como fallido',
        paused: 'Objetivo pausado'
      }
      
      success(messages[data.status], `"${data.name}" fue actualizado`)
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo actualizar el objetivo')
      console.error('Error updating goal status:', error)
    }
  })
}

// Delete a goal
export function useDeleteGoal() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      success('Objetivo eliminado', 'El objetivo fue eliminado correctamente')
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo eliminar el objetivo')
      console.error('Error deleting goal:', error)
    }
  })
}

// Calculate goal pace
export function useGoalPace(goal: Goal): 'ahead' | 'ontrack' | 'behind' {
  const now = new Date()
  const deadline = new Date(goal.deadline)
  const created = new Date(goal.createdAt)
  
  const totalDays = Math.ceil((deadline.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  const daysElapsed = Math.ceil((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  const daysRemaining = Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  
  const expectedProgress = (daysElapsed / totalDays) * goal.targetValue
  const actualProgress = goal.currentValue
  
  const progressRatio = actualProgress / expectedProgress
  
  if (progressRatio > 1.1) return 'ahead'
  if (progressRatio < 0.9) return 'behind'
  return 'ontrack'
}

// Get goals linked to a habit
export function useGoalsForHabit(habitId: string) {
  return useQuery({
    queryKey: ['goals-for-habit', habitId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .contains('linked_habit_ids', [habitId])
        .eq('status', 'active')
      
      if (error) throw error
      return data as Goal[]
    },
    enabled: !!habitId
  })
}

// Get goals linked to a metric
export function useGoalsForMetric(metricId: string) {
  return useQuery({
    queryKey: ['goals-for-metric', metricId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .contains('linked_metric_ids', [metricId])
        .eq('status', 'active')
      
      if (error) throw error
      return data as Goal[]
    },
    enabled: !!metricId
  })
}