'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCreateGoal, useUpdateGoal } from '@/lib/hooks/use-goals'
import { useMetrics } from '@/lib/hooks/use-metrics'
import { useHabits } from '@/lib/hooks/use-habits'
import { X, Plus, Link2, Check } from 'lucide-react'
import type { Goal, Metric, Habit } from '@/lib/types/entities'
import { cn } from '@/lib/utils'

interface CreateGoalDialogProps {
  open: boolean
  onClose: () => void
  goal?: Goal | null // For edit mode
}

const PERIODS = [
  { value: 'daily', label: 'Diario' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensual' }
] as const

const OPERATORS = [
  { value: 'gte', label: '≥' },
  { value: 'lte', label: '≤' },
  { value: 'eq', label: '=' }
] as const

export function CreateGoalDialog({ open, onClose, goal }: CreateGoalDialogProps) {
  const createGoal = useCreateGoal()
  const updateGoal = useUpdateGoal()
  const { data: metrics = [] } = useMetrics()
  const { data: habits = [] } = useHabits()
  const isEditMode = !!goal
  
  const [formData, setFormData] = useState({
    name: '',
    targetType: 'metric' as 'metric' | 'habit',
    targetId: '',
    operator: 'gte' as 'gte' | 'lte' | 'eq',
    targetValue: 10,
    period: 'weekly' as 'daily' | 'weekly' | 'monthly',
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    linkedMetricIds: [] as string[],
    linkedHabitIds: [] as string[]
  })
  
  const [showLinking, setShowLinking] = useState(false)

  // Load goal data in edit mode
  useEffect(() => {
    if (goal) {
      setFormData({
        name: goal.name,
        targetType: goal.targetType,
        targetId: goal.targetId,
        operator: goal.operator,
        targetValue: typeof goal.targetValue === 'string' ? parseFloat(goal.targetValue) : goal.targetValue,
        period: goal.period,
        endDate: goal.endDate || '',
        linkedMetricIds: goal.linkedMetricIds || [],
        linkedHabitIds: goal.linkedHabitIds || []
      })
      setShowLinking(!!((goal.linkedMetricIds && goal.linkedMetricIds.length > 0) || 
                     (goal.linkedHabitIds && goal.linkedHabitIds.length > 0)))
    }
  }, [goal])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return
      
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        handleSubmit()
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, formData]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = useCallback(async () => {
    if (!formData.name.trim() || !formData.targetId) return
    
    try {
      // Map to actual database schema
      const goalData: any = {
        name: formData.name,
        target_type: formData.targetType,
        target_id: formData.targetId,
        target_value: formData.targetValue,
        operator: formData.operator,
        period: formData.period,
        end_date: formData.endDate,
        start_date: goal?.startDate || new Date().toISOString().split('T')[0],
        is_active: goal?.isActive !== undefined ? goal.isActive : true,
        linked_metric_ids: formData.linkedMetricIds,
        linked_habit_ids: formData.linkedHabitIds
      }
      
      if (isEditMode && goal) {
        await updateGoal.mutateAsync({ id: goal.id, ...goalData })
      } else {
        await createGoal.mutateAsync(goalData)
      }
      
      onClose()
      // Reset form
      setFormData({
        name: '',
        targetType: 'metric',
        targetId: '',
        operator: 'gte',
        targetValue: 10,
        period: 'weekly',
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        linkedMetricIds: [],
        linkedHabitIds: []
      })
      setShowLinking(false)
    } catch (error) {
      console.error('Error saving goal:', error)
    }
  }, [formData, isEditMode, goal, createGoal, updateGoal, onClose])

  const availableTargets = formData.targetType === 'metric' ? metrics : habits

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-50"
        onClick={onClose}
      />
      
      {/* Dialog */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm z-50">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-base font-medium text-gray-900 dark:text-gray-100">
            {isEditMode ? 'Editar Objetivo' : 'Nuevo Objetivo'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nombre del objetivo
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Perder 5kg, Leer 30 páginas diarias"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 focus:border-transparent"
              autoFocus
            />
          </div>

          {/* Target Type */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Tipo
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, targetType: 'metric', targetId: '' })}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  formData.targetType === 'metric'
                    ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                    : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                }`}
              >
                Métrica
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, targetType: 'habit', targetId: '' })}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  formData.targetType === 'habit'
                    ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                    : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                }`}
              >
                Hábito
              </button>
            </div>
          </div>

          {/* Target Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {formData.targetType === 'metric' ? 'Métrica' : 'Hábito'}
            </label>
            <select
              value={formData.targetId}
              onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
            >
              <option value="">Seleccionar...</option>
              {availableTargets.map(target => (
                <option key={target.id} value={target.id}>
                  {target.name}
                </option>
              ))}
            </select>
          </div>

          {/* Operator and Target Value */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Objetivo
            </label>
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {OPERATORS.map(op => (
                  <button
                    key={op.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, operator: op.value })}
                    className={`w-8 h-8 flex items-center justify-center text-sm font-medium rounded transition-colors ${
                      formData.operator === op.value
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                value={formData.targetValue}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  targetValue: parseFloat(e.target.value) || 0
                })}
                step="0.1"
                className="flex-1 px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
              />
            </div>
          </div>

          {/* Period */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Período
            </label>
            <div className="grid grid-cols-3 gap-1">
              {PERIODS.map(period => (
                <button
                  key={period.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, period: period.value })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    formData.period === period.value
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Fecha límite
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
            />
          </div>
          
          {/* Link to Metrics and Habits */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowLinking(!showLinking)}
              className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              <Link2 className="h-3 w-3" />
              <span>Vincular métricas y hábitos</span>
              {(formData.linkedMetricIds.length > 0 || formData.linkedHabitIds.length > 0) && (
                <span className="ml-1 px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                  {formData.linkedMetricIds.length + formData.linkedHabitIds.length}
                </span>
              )}
            </button>
            
            {showLinking && (
              <div className="space-y-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-md border border-gray-200 dark:border-gray-800">
                {/* Linked Metrics */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Métricas vinculadas
                  </label>
                  <div className="space-y-1">
                    {metrics.map((metric) => {
                      const isLinked = formData.linkedMetricIds.includes(metric.id)
                      return (
                        <button
                          key={metric.id}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              linkedMetricIds: isLinked
                                ? prev.linkedMetricIds.filter(id => id !== metric.id)
                                : [...prev.linkedMetricIds, metric.id]
                            }))
                          }}
                          className={cn(
                            "w-full flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors",
                            isLinked
                              ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                              : "bg-white dark:bg-gray-950 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          <div className="flex items-center gap-1.5">
                            {metric.icon && <span className="text-sm">{metric.icon}</span>}
                            <span>{metric.name}</span>
                          </div>
                          {isLinked && <Check className="h-3 w-3" />}
                        </button>
                      )
                    })}
                    {metrics.length === 0 && (
                      <p className="text-xs text-gray-500 italic">No hay métricas disponibles</p>
                    )}
                  </div>
                </div>
                
                {/* Linked Habits */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Hábitos vinculados
                  </label>
                  <div className="space-y-1">
                    {habits.map((habit) => {
                      const isLinked = formData.linkedHabitIds.includes(habit.id)
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              linkedHabitIds: isLinked
                                ? prev.linkedHabitIds.filter(id => id !== habit.id)
                                : [...prev.linkedHabitIds, habit.id]
                            }))
                          }}
                          className={cn(
                            "w-full flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors",
                            isLinked
                              ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                              : "bg-white dark:bg-gray-950 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                          )}
                        >
                          <div className="flex items-center gap-1.5">
                            {habit.icon && <span className="text-sm">{habit.icon}</span>}
                            <span>{habit.name}</span>
                          </div>
                          {isLinked && <Check className="h-3 w-3" />}
                        </button>
                      )
                    })}
                    {habits.length === 0 && (
                      <p className="text-xs text-gray-500 italic">No hay hábitos disponibles</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-400 dark:text-gray-500">
            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">⌘</kbd>
            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs ml-0.5">↵</kbd>
            <span className="ml-1.5">para guardar</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!formData.name.trim() || !formData.targetId || createGoal.isPending || updateGoal.isPending}
              className="px-4 py-1.5 text-sm font-medium bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {createGoal.isPending || updateGoal.isPending 
                ? 'Guardando...' 
                : isEditMode 
                ? 'Guardar Cambios' 
                : 'Crear Objetivo'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}