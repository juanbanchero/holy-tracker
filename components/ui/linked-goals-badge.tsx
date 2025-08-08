'use client'

import { useState } from 'react'
import { Link2, Target } from 'lucide-react'
import { useGoals } from '@/lib/hooks/use-goals'
import { cn } from '@/lib/utils'
import type { Metric, Habit, Goal } from '@/lib/types/entities'

interface LinkedGoalsBadgeProps {
  entity: Metric | Habit
  entityType: 'metric' | 'habit'
  className?: string
  onGoalClick?: (goal: Goal) => void
}

export function LinkedGoalsBadge({ entity, entityType, className, onGoalClick }: LinkedGoalsBadgeProps) {
  const { data: goals = [] } = useGoals()
  const [showTooltip, setShowTooltip] = useState(false)
  
  // Find goals linked to this entity
  const linkedGoals = goals.filter((goal: Goal) => {
    if (entityType === 'metric') {
      return goal.linkedMetricIds?.includes(entity.id) || goal.targetId === entity.id
    } else {
      return goal.linkedHabitIds?.includes(entity.id) || goal.targetId === entity.id
    }
  })
  
  if (linkedGoals.length === 0) return null
  
  return (
    <div className="relative">
      <button
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={cn(
          "inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs",
          "text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors",
          className
        )}
      >
        <Link2 className="h-3 w-3" />
        <span>{linkedGoals.length}</span>
      </button>
      
      {/* Tooltip with linked goals */}
      {showTooltip && (
        <div className="absolute bottom-full left-0 mb-1 z-50">
          <div className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-md shadow-lg p-2 min-w-[200px]">
            <div className="text-xs font-medium mb-1">Objetivos vinculados:</div>
            <div className="space-y-1">
              {linkedGoals.map((goal: Goal) => (
                <button
                  key={goal.id}
                  onClick={() => onGoalClick?.(goal)}
                  className="w-full flex items-center gap-1.5 text-xs hover:bg-gray-800 dark:hover:bg-gray-200 rounded px-1 py-0.5 transition-colors text-left"
                >
                  <Target className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{goal.name}</span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-600 ml-auto">
                    {goal.period}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}