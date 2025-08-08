'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/lib/hooks/use-toast'

const supabase = createClient()

export interface Metric {
  id: string
  userId: string
  name: string
  type: 'numeric' | 'scale' | 'emoji' | 'text'
  unit?: string
  icon?: string
  color?: string
  config?: {
    min?: number
    max?: number
    emojis?: string[]
    labels?: string[]
  }
  createdAt: Date
  updatedAt: Date
}

export interface MetricEntry {
  id: string
  metricId: string
  date: string
  value: number | string
  note?: string
  createdAt: Date
}

// Fetch all metrics for the current user
export function useMetrics() {
  return useQuery({
    queryKey: ['metrics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('metrics')
        .select('*')
        .order('display_order', { ascending: true })
      
      if (error) throw error
      return data as Metric[]
    }
  })
}

// Fetch metric entries for a date range
export function useMetricEntries(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['metric-entries', startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('metric_entries')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })
      
      if (error) throw error
      return data as MetricEntry[]
    }
  })
}

// Get today's metric entries
export function useTodayMetrics() {
  const today = new Date().toISOString().split('T')[0]
  
  return useQuery({
    queryKey: ['today-metric-entries'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('entry_type', 'metric')
        .eq('date', today)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Map to expected format
      return (data || []).map(entry => ({
        id: entry.id,
        metricId: entry.target_id,
        date: entry.date,
        value: entry.value,
        note: entry.note,
        createdAt: new Date(entry.created_at)
      })) as MetricEntry[]
    }
  })
}

// Create a new metric
export function useCreateMetric() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async (metric: Omit<Metric, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      
      const { data, error } = await supabase
        .from('metrics')
        .insert({
          user_id: user.id,
          name: metric.name,
          type: metric.type,
          unit: metric.unit,
          icon: metric.icon,
          color: metric.color,
          config: metric.config
        })
        .select()
        .single()
      
      if (error) throw error
      return data as Metric
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
      success('Métrica creada', `"${data.name}" fue agregada correctamente`)
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo crear la métrica')
      console.error('Error creating metric:', error)
    }
  })
}

// Record a metric entry
export function useRecordMetric() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async ({ 
      metricId, 
      value, 
      note, 
      date = new Date().toISOString().split('T')[0] 
    }: {
      metricId: string
      value: number | string
      note?: string
      date?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      
      // Check if entry exists for today
      const { data: existing } = await supabase
        .from('entries')
        .select('id')
        .eq('user_id', user.id)
        .eq('entry_type', 'metric')
        .eq('target_id', metricId)
        .eq('date', date)
        .single()
      
      if (existing) {
        // Update existing entry
        const { data, error } = await supabase
          .from('entries')
          .update({ value: String(value), note })
          .eq('id', existing.id)
          .select()
          .single()
        
        if (error) throw error
        return data
      } else {
        // Create new entry
        const { data, error } = await supabase
          .from('entries')
          .insert({
            user_id: user.id,
            entry_type: 'metric',
            target_id: metricId,
            date,
            value: String(value),
            note
          })
          .select()
          .single()
        
        if (error) throw error
        return data
      }
    },
    onMutate: async ({ metricId, value, date = new Date().toISOString().split('T')[0] }) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['metric-entries'] })
      
      // Snapshot previous value
      const previousEntries = queryClient.getQueryData(['today-metric-entries'])
      
      // Optimistically update
      queryClient.setQueryData(['today-metric-entries'], (old: any) => {
        if (!old) return []
        
        const existingIndex = old.findIndex((e: any) => 
          e.metricId === metricId && e.date === date
        )
        
        const newEntry = {
          metricId,
          date,
          value,
          id: existingIndex >= 0 ? old[existingIndex].id : `temp-${Date.now()}`
        }
        
        if (existingIndex >= 0) {
          const updated = [...old]
          updated[existingIndex] = { ...old[existingIndex], ...newEntry }
          return updated
        } else {
          return [...old, newEntry]
        }
      })
      
      return { previousEntries }
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousEntries) {
        queryClient.setQueryData(
          ['today-metric-entries'],
          context.previousEntries
        )
      }
      errorToast('Error', 'No se pudo registrar la métrica')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['metric-entries'] })
      queryClient.invalidateQueries({ queryKey: ['today-metric-entries'] })
    },
    onSuccess: () => {
      success('Métrica registrada', 'El valor fue guardado correctamente')
    }
  })
}

// Update a metric
export function useUpdateMetric() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async ({ id, ...metric }: { id: string } & Partial<Omit<Metric, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) => {
      const { data, error } = await supabase
        .from('metrics')
        .update({
          name: metric.name,
          type: metric.type,
          unit: metric.unit,
          icon: metric.icon,
          color: metric.color,
          config: metric.config,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data as Metric
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
      success('Métrica actualizada', `"${data.name}" fue actualizada correctamente`)
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo actualizar la métrica')
      console.error('Error updating metric:', error)
    }
  })
}

// Delete a metric
export function useDeleteMetric() {
  const queryClient = useQueryClient()
  const { success, error: errorToast } = useToast()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('metrics')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
      success('Métrica eliminada', 'La métrica fue eliminada correctamente')
    },
    onError: (error) => {
      errorToast('Error', 'No se pudo eliminar la métrica')
      console.error('Error deleting metric:', error)
    }
  })
}

// Get metric statistics
export function useMetricStats(metricId: string, days: number = 30) {
  return useQuery({
    queryKey: ['metric-stats', metricId, days],
    queryFn: async () => {
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      const { data, error } = await supabase
        .from('metric_entries')
        .select('*')
        .eq('metric_id', metricId)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0])
        .order('date', { ascending: true })
      
      if (error) throw error
      
      const entries = data as MetricEntry[]
      
      // Calculate statistics
      const values = entries
        .map(e => typeof e.value === 'number' ? e.value : parseFloat(e.value as string))
        .filter(v => !isNaN(v))
      
      return {
        entries,
        stats: {
          count: entries.length,
          average: values.reduce((a, b) => a + b, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          latest: entries[entries.length - 1]?.value
        }
      }
    },
    enabled: !!metricId
  })
}