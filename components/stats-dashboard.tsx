'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Target, Calendar, Award } from 'lucide-react'

interface StatsProps {
  habits: any[]
  completions: Record<string, boolean>
}

export function StatsDashboard({ habits = [], completions = {} }: StatsProps) {
  const [currentStreak, setCurrentStreak] = useState(0)
  const [weeklyProgress, setWeeklyProgress] = useState(0)
  
  const completedToday = Object.values(completions).filter(Boolean).length
  const totalHabits = habits.length
  const todayPercentage = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0
  
  // Calculate mock streak (in real app, this would come from database)
  useEffect(() => {
    // Simulate a streak based on today's completions
    if (completedToday === totalHabits && totalHabits > 0) {
      setCurrentStreak(prev => prev + 1)
    }
    
    // Simulate weekly progress
    setWeeklyProgress(Math.floor(Math.random() * 30) + 40) // 40-70% for demo
  }, [completedToday, totalHabits])
  
  const stats = [
    {
      title: "Progreso de Hoy",
      value: `${todayPercentage}%`,
      description: `${completedToday} de ${totalHabits} completados`,
      icon: Target,
      color: todayPercentage === 100 ? 'text-green-600' : 'text-blue-600',
      bgColor: todayPercentage === 100 ? 'bg-green-100 dark:bg-green-950/20' : 'bg-blue-100 dark:bg-blue-950/20'
    },
    {
      title: 'Racha Actual',
      value: `${currentStreak} días`,
      description: currentStreak > 0 ? '¡Seguí así!' : '¡Empezá hoy!',
      icon: Award,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-950/20'
    },
    {
      title: 'Esta Semana',
      value: `${weeklyProgress}%`,
      description: 'Tasa de completado semanal',
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-950/20'
    },
    {
      title: 'Hábitos Activos',
      value: totalHabits.toString(),
      description: totalHabits === 0 ? 'Creá tu primer hábito' : 'Total de hábitos en seguimiento',
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100 dark:bg-indigo-950/20'
    }
  ]
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </div>
              
              {/* Progress bar for percentage stats */}
              {stat.title.includes('Progress') || stat.title.includes('Week') ? (
                <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      stat.title.includes('Today') 
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                        : 'bg-gradient-to-r from-purple-500 to-purple-600'
                    }`}
                    style={{ 
                      width: `${stat.title.includes('Today') ? todayPercentage : weeklyProgress}%` 
                    }}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}