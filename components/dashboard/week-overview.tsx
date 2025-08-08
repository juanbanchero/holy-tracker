'use client'

import { useMemo } from 'react'
import { useHabits, useWeekCompletions } from '@/lib/hooks/use-habits'
import { cn } from '@/lib/utils'

export function WeekOverview() {
  const { data: habits = [] } = useHabits()
  const { data: weekCompletions = [] } = useWeekCompletions()
  
  // Get the last 7 days
  const days = useMemo(() => {
    const result = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      result.push({
        date: date.toISOString().split('T')[0],
        dayName: date.toLocaleDateString('es', { weekday: 'short' }).charAt(0).toUpperCase(),
        isToday: i === 0
      })
    }
    return result
  }, [])
  
  // Calculate completion rate for each day
  const dayCompletions = useMemo(() => {
    return days.map(day => {
      const dayCompletions = weekCompletions.filter(c => c.date === day.date)
      const totalHabits = habits.filter(h => !h.isArchived && h.frequencyType === 'daily').length
      const completedHabits = dayCompletions.filter(c => parseFloat(c.value || '0') > 0).length
      
      return {
        ...day,
        completionRate: totalHabits > 0 ? completedHabits / totalHabits : 0,
        completed: completedHabits,
        total: totalHabits
      }
    })
  }, [days, weekCompletions, habits])
  
  return (
    <div className="p-6">
      <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-4">
        ÚLTIMOS 7 DÍAS
      </h3>
      
      <div className="grid grid-cols-7 gap-2">
        {dayCompletions.map((day) => (
          <div key={day.date} className="text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              {day.dayName}
            </div>
            <div 
              className={cn(
                "w-8 h-8 mx-auto rounded",
                day.completionRate === 0 && "bg-gray-100 dark:bg-gray-900",
                day.completionRate > 0 && day.completionRate < 0.5 && "bg-gray-200 dark:bg-gray-800",
                day.completionRate >= 0.5 && day.completionRate < 1 && "bg-gray-300 dark:bg-gray-700",
                day.completionRate === 1 && "bg-green-500",
                day.isToday && "ring-2 ring-gray-400 dark:ring-gray-600"
              )}
              title={`${day.completed}/${day.total} completados`}
            />
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-gray-500 dark:text-gray-400">
          Consistencia semanal
        </span>
        <span className="text-gray-900 dark:text-gray-100 font-medium">
          {Math.round(dayCompletions.reduce((acc, d) => acc + d.completionRate, 0) / 7 * 100)}%
        </span>
      </div>
    </div>
  )
}