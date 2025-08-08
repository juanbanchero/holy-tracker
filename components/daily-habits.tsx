'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Habit } from '@/lib/types/entities'
import { shouldHabitBeDoneOn } from '@/lib/types/entities'
import { useCompleteHabit } from '@/lib/hooks/use-habits'
import { useTodayEntries } from '@/lib/hooks/use-entries'
import { Check, X, Clock, Target } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface DailyHabitsProps {
  habits: Habit[]
  onCreateGoal?: (habit: Habit) => void
}

export function DailyHabits({ habits, onCreateGoal }: DailyHabitsProps) {
  const { data: todayEntries = [] } = useTodayEntries()
  const completeHabit = useCompleteHabit()
  const [completedHabits, setCompletedHabits] = useState<Set<string>>(new Set())
  const today = new Date()

  // Filter habits that should be done today
  const todayHabits = habits.filter(habit => shouldHabitBeDoneOn(habit, today))

  // Initialize completed habits from today's entries
  useEffect(() => {
    const completed = new Set<string>()
    todayEntries.forEach((entry: any) => {
      if ((entry as any).entryType === 'habit' && parseFloat(entry.value) > 0) {
        completed.add((entry as any).targetId || entry.habitId)
      }
    })
    setCompletedHabits(completed)
  }, [todayEntries])

  const handleToggleHabit = async (habit: Habit) => {
    const isCompleted = completedHabits.has(habit.id)
    
    // Optimistic update
    setCompletedHabits(prev => {
      const next = new Set(prev)
      if (isCompleted) {
        next.delete(habit.id)
      } else {
        next.add(habit.id)
      }
      return next
    })

    try {
      await completeHabit.mutateAsync({
        habitId: habit.id,
        completed: !isCompleted,
        date: today,
      })
    } catch (error) {
      // Revert on error
      setCompletedHabits(prev => {
        const next = new Set(prev)
        if (isCompleted) {
          next.add(habit.id)
        } else {
          next.delete(habit.id)
        }
        return next
      })
      console.error('Error toggling habit:', error)
    }
  }

  // Keyboard shortcuts for habits (1-9)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      
      const key = parseInt(e.key)
      if (key >= 1 && key <= 9 && key <= todayHabits.length) {
        e.preventDefault()
        const habit = todayHabits[key - 1]
        handleToggleHabit(habit)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [todayHabits, completedHabits])

  const getCompletionTime = (habitId: string): string | null => {
    const entry = todayEntries.find(
      (e: any) => (e as any).entryType === 'habit' && ((e as any).targetId === habitId || e.habitId === habitId)
    )
    if (entry) {
      return format(new Date((entry as any).createdAt || (entry as any).timestamp || new Date()), 'HH:mm')
    }
    return null
  }

  if (todayHabits.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
        <p className="text-center text-zinc-500 text-sm">
          No hay hábitos programados para hoy
        </p>
      </div>
    )
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
      <div className="space-y-2">
        {todayHabits.map((habit, index) => {
          const isCompleted = completedHabits.has(habit.id)
          const completionTime = getCompletionTime(habit.id)
          const shortcut = index < 9 ? index + 1 : null
          
          return (
            <motion.button
              key={habit.id}
              onClick={() => handleToggleHabit(habit)}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200",
                "hover:bg-zinc-800/50 group",
                isCompleted 
                  ? "bg-zinc-800/30 text-zinc-400" 
                  : "bg-transparent text-white"
              )}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="flex items-center space-x-3">
                {/* Checkbox */}
                <div className="relative">
                  <motion.div
                    className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center",
                      isCompleted
                        ? "bg-green-500 border-green-500"
                        : "border-zinc-600 group-hover:border-zinc-500"
                    )}
                    animate={{
                      scale: isCompleted ? [1, 1.2, 1] : 1,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <AnimatePresence>
                      {isCompleted && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Check className="w-3 h-3 text-white" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  
                  {/* Shortcut indicator */}
                  {shortcut && (
                    <span className="absolute -top-1 -left-1 w-3 h-3 bg-zinc-800 rounded-full flex items-center justify-center text-[8px] text-zinc-500 font-medium">
                      {shortcut}
                    </span>
                  )}
                </div>

                {/* Habit name and icon */}
                <div className="flex items-center space-x-2">
                  {habit.icon && (
                    <span className={cn(
                      "text-lg transition-opacity",
                      isCompleted && "opacity-50"
                    )}>
                      {habit.icon}
                    </span>
                  )}
                  <span className={cn(
                    "text-sm font-medium transition-all",
                    isCompleted && "line-through opacity-60"
                  )}>
                    {habit.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Quick goal creation */}
                {onCreateGoal && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onCreateGoal(habit)
                    }}
                    className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors opacity-0 group-hover:opacity-100"
                    title="Crear objetivo para este hábito"
                  >
                    <Target className="w-3.5 h-3.5" />
                  </button>
                )}
                
                {/* Completion time */}
                {isCompleted && completionTime && (
                  <div className="flex items-center space-x-1 text-xs text-zinc-500">
                    <Clock className="w-3 h-3" />
                    <span>{completionTime}</span>
                  </div>
                )}
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* Stats */}
      <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
        <span>
          {completedHabits.size} de {todayHabits.length} completados
        </span>
        <span className="flex items-center space-x-2">
          <span>Presiona 1-9 para marcar</span>
        </span>
      </div>
    </div>
  )
}