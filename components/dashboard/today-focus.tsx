'use client'

import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { Check, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useHabits, useAllCompletions, useToggleCompletion } from '@/lib/hooks/use-habits'
import { useMetrics, useTodayMetrics, useRecordMetric } from '@/lib/hooks/use-metrics'
import { useQueryClient } from '@tanstack/react-query'
import { LinkedGoalsBadge } from '@/components/ui/linked-goals-badge'
import { DurationInputCompact } from '@/components/ui/duration-input'
import { ScaleInputCompact } from '@/components/ui/scale-input'
import { formatDuration, formatScale, formatBoolean } from '@/lib/helpers/format'
import { useRouter } from 'next/navigation'

export function TodayFocus() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const [editingMetric, setEditingMetric] = useState<string | null>(null)
  const [tempValue, setTempValue] = useState<string>('')
  const [focusedIndex, setFocusedIndex] = useState<number>(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Fetch habits data
  const { data: allHabits = [], isLoading: habitsLoading } = useHabits()
  const today = new Date().toISOString().split('T')[0]
  const { data: completions = [] } = useAllCompletions(today)
  const toggleCompletion = useToggleCompletion()
  
  // Fetch metrics data
  const { data: metrics = [], isLoading: metricsLoading } = useMetrics()
  const { data: todayEntries = [] } = useTodayMetrics()
  const recordMetric = useRecordMetric()
  
  // Filter today's habits
  const todayHabits = useMemo(() => {
    return allHabits.filter(habit => {
      if (habit.isArchived) return false
      return habit.frequencyType === 'daily'
    }).slice(0, 5) // Limit to 5 most important
  }, [allHabits])
  
  // Filter today's metrics
  const todayMetrics = useMemo(() => {
    return metrics.slice(0, 3) // Limit to 3 most important - metrics from hook don't have isArchived
  }, [metrics])
  
  // Handle habit completion
  const handleHabitComplete = useCallback(async (habitId: string) => {
    const completion = completions.find(c => c.habitId === habitId)
    const isCompleted = completion && parseFloat(completion.value || '0') > 0
    
    await toggleCompletion.mutateAsync({
      habitId,
      date: new Date(today),
      completed: !isCompleted
    })
    
    await queryClient.invalidateQueries({ queryKey: ['completions', 'all', today] })
  }, [completions, today, toggleCompletion, queryClient])
  
  // Handle metric value submission
  const handleMetricSubmit = useCallback(async (metricId: string, value?: number) => {
    const finalValue = value !== undefined ? value : parseFloat(tempValue)
    if (isNaN(finalValue) && !value) return
    
    await recordMetric.mutateAsync({
      metricId,
      value: String(finalValue), // Convert to string as expected by API
      date: today
    })
    
    setEditingMetric(null)
    setTempValue('')
  }, [tempValue, recordMetric, today])
  
  // Keyboard navigation for habits (1-9 keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      
      // Number keys 1-9 for habits
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const key = parseInt(e.key)
        if (key >= 1 && key <= 9 && key <= todayHabits.length) {
          e.preventDefault()
          const habit = todayHabits[key - 1]
          handleHabitComplete(habit.id)
        }
        
        // 'm' followed by number for metrics
        if (e.key === 'm' && !editingMetric) {
          e.preventDefault()
          // Listen for the next key press for metric selection
          const handleMetricKey = (event: KeyboardEvent) => {
            const metricIndex = parseInt(event.key)
            if (metricIndex >= 1 && metricIndex <= 9 && metricIndex <= todayMetrics.length) {
              event.preventDefault()
              const metric = todayMetrics[metricIndex - 1]
              setEditingMetric(metric.id)
              setTempValue(String(todayEntries.find(e => e.metricId === metric.id)?.value || ''))
            }
            window.removeEventListener('keydown', handleMetricKey)
          }
          window.addEventListener('keydown', handleMetricKey)
          // Clean up listener after 2 seconds if no key pressed
          setTimeout(() => window.removeEventListener('keydown', handleMetricKey), 2000)
        }
      }
      
      // Tab navigation
      if (e.key === 'Tab') {
        const totalItems = todayHabits.length + todayMetrics.length
        if (totalItems === 0) return
        
        if (e.shiftKey) {
          // Shift+Tab: go backwards
          setFocusedIndex(prev => prev <= 0 ? totalItems - 1 : prev - 1)
        } else {
          // Tab: go forwards
          setFocusedIndex(prev => prev >= totalItems - 1 ? 0 : prev + 1)
        }
        e.preventDefault()
      }
      
      // Enter/Space to activate focused item
      if ((e.key === 'Enter' || e.key === ' ') && focusedIndex >= 0) {
        e.preventDefault()
        
        if (focusedIndex < todayHabits.length) {
          // It's a habit
          const habit = todayHabits[focusedIndex]
          handleHabitComplete(habit.id)
        } else {
          // It's a metric
          const metricIndex = focusedIndex - todayHabits.length
          const metric = todayMetrics[metricIndex]
          if (metric) {
            setEditingMetric(metric.id)
            setTempValue(String(todayEntries.find(e => e.metricId === metric.id)?.value || ''))
          }
        }
      }
      
      // Escape to cancel editing
      if (e.key === 'Escape' && editingMetric) {
        setEditingMetric(null)
        setTempValue('')
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [todayHabits, todayMetrics, handleHabitComplete, editingMetric, focusedIndex, todayEntries])
  
  if (habitsLoading || metricsLoading) {
    return (
      <div className="p-6 space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-10 bg-gray-50 dark:bg-gray-950 animate-pulse" />
        ))}
      </div>
    )
  }
  
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-800">
      {/* Habits */}
      <div className="p-6 space-y-1">
        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
          HÁBITOS
        </h3>
        {todayHabits.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            No hay hábitos para hoy
          </p>
        ) : (
          <div className="space-y-1">
            {todayHabits.map(habit => {
              const completion = completions.find(c => c.habitId === habit.id)
              const isCompleted = completion && parseFloat(completion.value || '0') > 0
              
              const habitIndex = todayHabits.indexOf(habit)
              const isFocused = focusedIndex === habitIndex
              
              return (
                <button
                  key={habit.id}
                  onClick={() => handleHabitComplete(habit.id)}
                  onFocus={() => setFocusedIndex(habitIndex)}
                  tabIndex={0}
                  aria-label={`${habit.name} - ${isCompleted ? 'completado' : 'no completado'}`}
                  className={cn(
                    "w-full flex items-center gap-3 px-2 py-2 -mx-2 rounded",
                    "hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950",
                    isCompleted && "opacity-50",
                    isFocused && "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-950"
                  )}
                >
                  <div className="relative w-4 h-4">
                    {isCompleted ? (
                      <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-white" />
                      </div>
                    ) : (
                      <Circle className="h-4 w-4 text-gray-400" />
                    )}
                    {habitIndex < 9 && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-[8px] text-gray-500 font-medium border border-gray-200 dark:border-gray-700">
                        {habitIndex + 1}
                      </span>
                    )}
                  </div>
                  <span className={cn(
                    "text-sm flex-1 text-left",
                    isCompleted ? "text-gray-400 line-through" : "text-gray-900 dark:text-gray-100"
                  )}>
                    {habit.name}
                  </span>
                  <LinkedGoalsBadge 
                    entity={habit}
                    entityType="habit"
                    className="ml-2"
                    onGoalClick={(goal) => router.push(`/goals/${goal.id}`)}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>
      
      {/* Metrics */}
      {todayMetrics.length > 0 && (
        <div className="p-6 space-y-1">
          <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
            MÉTRICAS
          </h3>
          <div className="space-y-2">
            {todayMetrics.map((metric, index) => {
              const todayEntry = todayEntries.find(e => e.metricId === metric.id)
              const currentValue = todayEntry?.value ? parseFloat(todayEntry.value) : 0
              const metricIndex = todayHabits.length + index
              const isFocused = focusedIndex === metricIndex
              
              return (
                <div 
                  key={metric.id} 
                  className={cn(
                    "flex items-center justify-between px-2 py-2 -mx-2 rounded transition-colors",
                    isFocused && "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-950"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      {metric.name}
                      {index < 9 && (
                        <span className="text-[10px] px-1 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 rounded font-mono">
                          m{index + 1}
                        </span>
                      )}
                    </span>
                    <LinkedGoalsBadge 
                      entity={metric as any}
                      entityType="metric"
                      onGoalClick={(goal) => router.push(`/goals/${goal.id}`)}
                    />
                  </div>
                  {editingMetric === metric.id ? (
                    <div className="flex items-center gap-2">
                      {/* Duration Input - Note: hook metric type doesn't include 'duration' */}
                      {(metric.type as any) === 'duration' && (
                        <>
                          <DurationInputCompact
                            value={currentValue}
                            onChange={(value) => handleMetricSubmit(metric.id, value)}
                            autoFocus
                          />
                        </>
                      )}
                      
                      {/* Scale Input */}
                      {metric.type === 'scale' && (
                        <ScaleInputCompact
                          value={currentValue || (metric.config as any)?.min || 1}
                          onChange={(value) => handleMetricSubmit(metric.id, value)}
                          min={(metric.config as any)?.min || 1}
                          max={(metric.config as any)?.max || 5}
                        />
                      )}
                      
                      {/* Boolean Input - Note: hook metric type doesn't include 'boolean' */}
                      {(metric.type as any) === 'boolean' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMetricSubmit(metric.id, 1)}
                            className={cn(
                              "px-2 py-1 text-xs rounded",
                              currentValue === 1
                                ? "bg-green-500 text-white"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                            )}
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMetricSubmit(metric.id, 0)}
                            className={cn(
                              "px-2 py-1 text-xs rounded",
                              currentValue === 0
                                ? "bg-red-500 text-white"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                            )}
                          >
                            No
                          </button>
                        </div>
                      )}
                      
                      {/* Numeric Input */}
                      {metric.type === 'numeric' && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            handleMetricSubmit(metric.id)
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="number"
                            step="0.1"
                            value={tempValue}
                            onChange={(e) => setTempValue(e.target.value)}
                            className="w-20 h-7 px-2 text-sm border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-gray-500"
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                          >
                            OK
                          </button>
                        </form>
                      )}
                      
                      <button
                        onClick={() => setEditingMetric(null)}
                        className="text-xs text-gray-400 hover:text-gray-600 ml-1"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingMetric(metric.id)
                        setTempValue(String(todayEntry?.value || ''))
                      }}
                      onFocus={() => setFocusedIndex(metricIndex)}
                      tabIndex={0}
                      aria-label={`${metric.name} - valor actual: ${todayEntry?.value || 'sin valor'}`}
                      className={cn(
                        "text-sm text-gray-500 hover:text-gray-900 dark:hover:text-gray-100",
                        "px-2 py-1 rounded transition-colors",
                        "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
                      )}
                    >
                      {(metric.type as any) === 'duration' && todayEntry?.value ? (
                        formatDuration(currentValue)
                      ) : metric.type === 'scale' && todayEntry?.value ? (
                        formatScale(currentValue, metric.config as any)
                      ) : (metric.type as any) === 'boolean' && todayEntry?.value !== undefined ? (
                        formatBoolean(currentValue)
                      ) : metric.type === 'numeric' && todayEntry?.value ? (
                        <>
                          {currentValue} {metric.unit}
                        </>
                      ) : (
                        '—'
                      )}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}