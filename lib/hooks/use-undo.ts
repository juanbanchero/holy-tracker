/**
 * Undo functionality for Holy Tracker
 * Allows users to undo delete and archive operations
 */

'use client'

import * as React from 'react'
import { useToast } from '@/lib/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { useQueryClient } from '@tanstack/react-query'
import { logError } from '@/lib/error-handler'
import type { habits, entries } from '@/lib/db/schema'

type Habit = typeof habits.$inferSelect
type Entry = typeof entries.$inferSelect

// Undo operation types
export type UndoOperationType = 'delete' | 'archive' | 'update'

// Undo item interface
export interface UndoItem {
  id: string
  type: UndoOperationType
  timestamp: number
  expiresAt: number
  data: {
    habit?: Habit
    completions?: Entry[]
    previousState?: any
  }
  description: string
}

// Undo context
interface UndoContextValue {
  undoStack: UndoItem[]
  canUndo: boolean
  addUndo: (item: Omit<UndoItem, 'id' | 'timestamp' | 'expiresAt'>) => void
  executeUndo: (id: string) => Promise<void>
  clearExpired: () => void
  clearAll: () => void
}

const UndoContext = React.createContext<UndoContextValue | null>(null)

// Undo provider component
export function UndoProvider({ children }: { children: React.ReactNode }) {
  const [undoStack, setUndoStack] = React.useState<UndoItem[]>([])
  const supabase = createClient()
  const queryClient = useQueryClient()
  const { success, error: errorToast, info } = useToast()
  
  // Clear expired undo items
  const clearExpired = React.useCallback(() => {
    const now = Date.now()
    setUndoStack(prev => prev.filter(item => item.expiresAt > now))
  }, [])
  
  // Check for expired items periodically
  React.useEffect(() => {
    const interval = setInterval(clearExpired, 1000)
    return () => clearInterval(interval)
  }, [clearExpired])
  
  // Add item to undo stack
  const addUndo = React.useCallback((item: Omit<UndoItem, 'id' | 'timestamp' | 'expiresAt'>) => {
    const undoItem: UndoItem = {
      ...item,
      id: `undo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      expiresAt: Date.now() + 10000, // 10 seconds to undo
    }
    
    setUndoStack(prev => [...prev, undoItem])
    
    // Show toast with undo action
    const toastId = info(
      item.description,
      'Puedes deshacer esta acción'
    )
    
    // Auto-remove after expiration
    setTimeout(() => {
      setUndoStack(prev => prev.filter(i => i.id !== undoItem.id))
    }, 10000)
  }, [])
  
  // Execute undo operation
  const executeUndo = React.useCallback(async (id: string) => {
    const item = undoStack.find(i => i.id === id)
    if (!item) {
      errorToast('Error', 'No se puede deshacer esta acción')
      return
    }
    
    try {
      switch (item.type) {
        case 'delete':
          // Restore deleted habit
          if (item.data.habit) {
            const { id: habitId, ...habitData } = item.data.habit
            
            // Restore habit
            const { data: restoredHabit, error: habitError } = await supabase
              .from('habits')
              .insert({
                ...habitData,
                id: habitId, // Preserve original ID
              })
              .select()
              .single()
            
            if (habitError) throw habitError
            
            // Restore completions if any
            if (item.data.completions && item.data.completions.length > 0) {
              const { error: completionsError } = await supabase
                .from('habit_completions')
                .insert(item.data.completions)
              
              if (completionsError) {
                console.warn('Failed to restore completions:', completionsError)
              }
            }
            
            success('Hábito restaurado', `"${item.data.habit.name}" fue restaurado`)
          }
          break
        
        case 'archive':
          // Unarchive habit
          if (item.data.habit) {
            const { error } = await supabase
              .from('habits')
              .update({ is_archived: false })
              .eq('id', item.data.habit.id)
            
            if (error) throw error
            
            success('Hábito restaurado', `"${item.data.habit.name}" fue restaurado`)
          }
          break
        
        case 'update':
          // Restore previous state
          if (item.data.previousState && item.data.habit) {
            const { error } = await supabase
              .from('habits')
              .update(item.data.previousState)
              .eq('id', item.data.habit.id)
            
            if (error) throw error
            
            success('Cambios revertidos', 'Los cambios fueron deshechos')
          }
          break
      }
      
      // Remove from stack
      setUndoStack(prev => prev.filter(i => i.id !== id))
      
      // Invalidate queries to refresh UI
      await queryClient.invalidateQueries({ queryKey: ['habits'] })
      await queryClient.invalidateQueries({ queryKey: ['completions'] })
      
    } catch (error) {
      logError(error, { context: 'Undo operation', item })
      errorToast('Error', 'No se pudo deshacer la acción')
    }
  }, [undoStack, supabase, queryClient, success, errorToast])
  
  // Clear all undo items
  const clearAll = React.useCallback(() => {
    setUndoStack([])
  }, [])
  
  const value: UndoContextValue = {
    undoStack,
    canUndo: undoStack.length > 0,
    addUndo,
    executeUndo,
    clearExpired,
    clearAll,
  }
  
  return React.createElement(
    UndoContext.Provider,
    { value },
    children
  )
}

// Hook to use undo functionality
export function useUndo() {
  const context = React.useContext(UndoContext)
  if (!context) {
    throw new Error('useUndo must be used within UndoProvider')
  }
  return context
}

// Hook for delete with undo
export function useDeleteWithUndo() {
  const { addUndo } = useUndo()
  const supabase = createClient()
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  
  const deleteHabit = React.useCallback(async (habit: Habit) => {
    try {
      // First, fetch all completions for this habit
      const { data: completions } = await supabase
        .from('habit_completions')
        .select('*')
        .eq('habit_id', habit.id)
      
      // Delete the habit
      const { error: deleteError } = await supabase
        .from('habits')
        .delete()
        .eq('id', habit.id)
      
      if (deleteError) throw deleteError
      
      // Add to undo stack
      addUndo({
        type: 'delete',
        data: {
          habit,
          completions: completions || [],
        },
        description: `Hábito "${habit.name}" eliminado`,
      })
      
      // Invalidate queries
      await queryClient.invalidateQueries({ queryKey: ['habits'] })
      await queryClient.invalidateQueries({ queryKey: ['completions'] })
      
      success('Eliminado', `"${habit.name}" fue eliminado`)
      
    } catch (err) {
      logError(err, { context: 'Delete habit with undo', habit })
      error('Error', 'No se pudo eliminar el hábito')
      throw err
    }
  }, [supabase, queryClient, addUndo, success, error])
  
  return deleteHabit
}

// Hook for archive with undo
export function useArchiveWithUndo() {
  const { addUndo } = useUndo()
  const supabase = createClient()
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  
  const archiveHabit = React.useCallback(async (habit: Habit, archive: boolean = true) => {
    try {
      const { error: archiveError } = await supabase
        .from('habits')
        .update({ is_archived: archive })
        .eq('id', habit.id)
      
      if (archiveError) throw archiveError
      
      // Add to undo stack
      addUndo({
        type: 'archive',
        data: { habit },
        description: archive 
          ? `Hábito "${habit.name}" archivado`
          : `Hábito "${habit.name}" restaurado`,
      })
      
      // Invalidate queries
      await queryClient.invalidateQueries({ queryKey: ['habits'] })
      
      success(
        archive ? 'Archivado' : 'Restaurado',
        `"${habit.name}" fue ${archive ? 'archivado' : 'restaurado'}`
      )
      
    } catch (err) {
      logError(err, { context: 'Archive habit with undo', habit })
      error('Error', `No se pudo ${archive ? 'archivar' : 'restaurar'} el hábito`)
      throw err
    }
  }, [supabase, queryClient, addUndo, success, error])
  
  return archiveHabit
}

// Hook for update with undo
export function useUpdateWithUndo() {
  const { addUndo } = useUndo()
  const supabase = createClient()
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  
  const updateHabit = React.useCallback(async (
    habitId: string,
    updates: Partial<Habit>,
    previousState: Habit
  ) => {
    try {
      const { data, error: updateError } = await supabase
        .from('habits')
        .update(updates)
        .eq('id', habitId)
        .select()
        .single()
      
      if (updateError) throw updateError
      
      // Add to undo stack
      addUndo({
        type: 'update',
        data: {
          habit: data,
          previousState,
        },
        description: `Cambios en "${data.name}" guardados`,
      })
      
      // Invalidate queries
      await queryClient.invalidateQueries({ queryKey: ['habits'] })
      
      success('Actualizado', 'Los cambios fueron guardados')
      
      return data
    } catch (err) {
      logError(err, { context: 'Update habit with undo', habitId, updates })
      error('Error', 'No se pudieron guardar los cambios')
      throw err
    }
  }, [supabase, queryClient, addUndo, success, error])
  
  return updateHabit
}