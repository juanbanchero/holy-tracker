'use client'

import { motion } from 'framer-motion'
import { useGoals } from '@/lib/hooks/use-goals'
import { Trophy, Target, TrendingUp, Clock, Link2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatMetricValue, formatHabitValue, isMetric } from '@/lib/types/entities'
import { useMetrics } from '@/lib/hooks/use-metrics'
import { useHabits } from '@/lib/hooks/use-habits'
import { useEntries } from '@/lib/hooks/use-entries'
import { useRouter } from 'next/navigation'
import { calculateGoalProgress, getProgressDescription } from '@/lib/helpers/goal-progress'

export function WeeklyGoals() {
  const { data: goals = [], isLoading } = useGoals()
  const { data: metrics = [] } = useMetrics()
  const { data: habits = [] } = useHabits()
  const { data: entries = [] } = useEntries()
  const router = useRouter()

  // Filter only weekly goals
  const weeklyGoals = goals.filter((goal: any) => goal.period === 'weekly')

  if (isLoading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-zinc-800 rounded w-1/3 mb-2" />
              <div className="h-8 bg-zinc-800 rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (weeklyGoals.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
        <p className="text-center text-zinc-500 text-sm">
          No tienes metas semanales configuradas
        </p>
      </div>
    )
  }

  const getProgressColor = (percentage: number, isAchieved: boolean) => {
    if (isAchieved) return 'bg-green-500'
    if (percentage >= 75) return 'bg-yellow-500'
    if (percentage >= 50) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getProgressTextColor = (percentage: number, isAchieved: boolean) => {
    if (isAchieved) return 'text-green-400'
    if (percentage >= 75) return 'text-yellow-400'
    if (percentage >= 50) return 'text-orange-400'
    return 'text-red-400'
  }

  const formatProgress = (currentValue: number, targetValue: string) => {
    // Format progress with current and target values
    const target = parseFloat(targetValue || '1')
    return `${currentValue.toFixed(target % 1 === 0 ? 0 : 1)} / ${target}`
  }
  
  const getLinkedMetrics = (goal: any) => {
    if (!goal.linkedMetricIds || goal.linkedMetricIds.length === 0) return []
    return metrics.filter(m => goal.linkedMetricIds.includes(m.id))
  }
  
  const getLinkedHabits = (goal: any) => {
    if (!goal.linkedHabitIds || goal.linkedHabitIds.length === 0) return []
    return habits.filter(h => goal.linkedHabitIds.includes(h.id))
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
      <div className="space-y-4">
        {weeklyGoals.map((goal: any) => {
          // Calculate progress including linked items
          const progress = calculateGoalProgress(goal, entries, metrics, habits)
          const { currentValue, progressPercentage, isAchieved } = progress
          const progressColor = getProgressColor(progressPercentage, isAchieved)
          const textColor = getProgressTextColor(progressPercentage, isAchieved)
          const progressDescription = getProgressDescription(goal, metrics, habits)
          
          return (
            <div key={goal.id} className="space-y-2">
              {/* Goal header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {goal.target.icon && (
                    <span className="text-lg">{goal.target.icon}</span>
                  )}
                  <h3 className="text-sm font-medium text-white">
                    {goal.name}
                  </h3>
                  {isAchieved && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", duration: 0.5 }}
                    >
                      <Trophy className="w-4 h-4 text-yellow-500" />
                    </motion.div>
                  )}
                </div>
                
                <span className={cn("text-sm font-medium", textColor)}>
                  {formatProgress(currentValue, goal.targetValue)}
                </span>
              </div>
              
              {/* Linked items badges with calculation info */}
              {(getLinkedMetrics(goal).length > 0 || getLinkedHabits(goal).length > 0) && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 flex-wrap">
                    <Link2 className="h-3 w-3 text-zinc-500" />
                    {getLinkedMetrics(goal).map((metric: any) => (
                      <button
                        key={metric.id}
                        onClick={() => router.push(`/metrics/${metric.id}`)}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] text-zinc-400 hover:text-zinc-300 transition-colors"
                        title={`Ver métrica: ${metric.name}`}
                      >
                        {metric.icon && <span className="text-xs">{metric.icon}</span>}
                        <span>{metric.name}</span>
                      </button>
                    ))}
                    {getLinkedHabits(goal).map((habit: any) => (
                      <button
                        key={habit.id}
                        onClick={() => router.push(`/habits/${habit.id}`)}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[10px] text-zinc-400 hover:text-zinc-300 transition-colors"
                        title={`Ver hábito: ${habit.name}`}
                      >
                        {habit.icon && <span className="text-xs">{habit.icon}</span>}
                        <span>{habit.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-zinc-600 italic">
                    Calculado desde: {progressDescription}
                  </p>
                </div>
              )}

              {/* Progress bar */}
              <div className="relative">
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className={cn("h-full rounded-full", progressColor)}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, progressPercentage)}%` }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 100, 
                      damping: 20,
                      delay: 0.1
                    }}
                  />
                </div>
                
                {/* Progress indicators */}
                {goal.targetType === 'habit' && (
                  <div className="absolute top-0 left-0 w-full h-full flex">
                    {Array.from({ length: parseInt(goal.targetValue) }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 border-r border-zinc-700 last:border-r-0"
                        style={{ opacity: 0.3 }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Goal details */}
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <div className="flex items-center space-x-3">
                  <span className={cn(
                    "font-medium",
                    isAchieved ? "text-green-400" : "text-zinc-400"
                  )}>
                    {Math.round(progressPercentage)}%
                  </span>
                  {goal.daysRemaining !== undefined && (
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {goal.daysRemaining === 0 
                          ? 'Último día' 
                          : `${goal.daysRemaining} días restantes`}
                      </span>
                    </span>
                  )}
                </div>
                
                {/* Achievement animation */}
                {isAchieved && (
                  <motion.span
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-green-400 font-medium"
                  >
                    Meta alcanzada
                  </motion.span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary stats */}
      <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
        <span>
          {weeklyGoals.filter((g: any) => {
            const current = parseFloat((g as any).currentValue || '0')
            const target = parseFloat((g as any).targetValue || '1')
            return (current / target) >= 1
          }).length} de {weeklyGoals.length} metas alcanzadas
        </span>
        <span className="flex items-center space-x-1">
          <TrendingUp className="w-3 h-3" />
          <span>
            Progreso promedio: {Math.round(
              weeklyGoals.reduce((sum, g: any) => {
                const current = parseFloat((g as any).currentValue || '0')
                const target = parseFloat((g as any).targetValue || '1')
                const progressPercentage = (current / target) * 100
                return sum + progressPercentage
              }, 0) / weeklyGoals.length
            )}%
          </span>
        </span>
      </div>
    </div>
  )
}