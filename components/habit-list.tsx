'use client'

import { useState, useEffect } from 'react'
import { useHabits, useDeleteHabit, useToggleCompletion, useHabitCompletions } from '@/lib/hooks/use-habits'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Check, X, Trash2, Loader2, CheckCircle2, Circle } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

export function HabitList() {
  const { data: habits, isLoading } = useHabits()
  const deleteHabit = useDeleteHabit()
  const toggleCompletion = useToggleCompletion()
  const [completions, setCompletions] = useState<Record<string, boolean>>({})
  
  const today = format(new Date(), 'yyyy-MM-dd')
  
  // Track completion states locally for immediate feedback
  useEffect(() => {
    if (habits) {
      const newCompletions: Record<string, boolean> = {}
      habits.forEach(habit => {
        // This would ideally come from the database
        newCompletions[habit.id] = false
      })
      setCompletions(newCompletions)
    }
  }, [habits])
  
  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }
  
  if (!habits || habits.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Aún no tenés hábitos. ¡Creá tu primer hábito para empezar!
          </p>
        </CardContent>
      </Card>
    )
  }
  
  const handleToggle = async (habitId: string, habitName: string) => {
    const isCompleted = !completions[habitId]
    
    // Optimistic update
    setCompletions(prev => ({ ...prev, [habitId]: isCompleted }))
    
    try {
      await toggleCompletion.mutateAsync({
        habitId,
        date: today,
        value: isCompleted ? 1 : 0,
      })
      
      if (isCompleted) {
        toast.success(`¡Excelente! "${habitName}" completado`)
      } else {
        toast.info(`"${habitName}" desmarcado`)
      }
      
      // Check if all habits are completed
      const allCompleted = Object.values({ ...completions, [habitId]: isCompleted })
        .filter(Boolean).length === habits?.length
      
      if (allCompleted && habits && habits.length > 0) {
        setTimeout(() => {
          toast.success('🎉 ¡Todos los hábitos completados por hoy! ¡Increíble trabajo!')
        }, 500)
      }
    } catch (error) {
      // Revert on error
      setCompletions(prev => ({ ...prev, [habitId]: !isCompleted }))
      toast.error('Error al actualizar el hábito. Por favor, intentá de nuevo.')
      console.error('Failed to toggle completion:', error)
    }
  }
  
  const handleDelete = async (id: string, habitName: string) => {
    if (confirm(`¿Estás seguro que querés eliminar "${habitName}"?`)) {
      try {
        await deleteHabit.mutateAsync(id)
        toast.success(`Hábito "${habitName}" eliminado`)
      } catch (error) {
        toast.error('Error al eliminar el hábito. Por favor, intentá de nuevo.')
        console.error('Failed to delete habit:', error)
      }
    }
  }
  
  const handleNumericUpdate = async (habitId: string, value: string) => {
    const numValue = parseFloat(value) || 0
    await toggleCompletion.mutateAsync({
      habitId,
      date: today,
      value: numValue,
    })
  }
  
  const completedCount = Object.values(completions).filter(Boolean).length
  const completionPercentage = habits.length > 0 
    ? Math.round((completedCount / habits.length) * 100)
    : 0
  
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Hábitos de Hoy</CardTitle>
            <div className="text-sm text-muted-foreground">
              {completedCount}/{habits.length} completados ({completionPercentage}%)
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {habits.map((habit) => {
              const isCompleted = completions[habit.id]
              
              return (
                <div
                  key={habit.id}
                  className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                    isCompleted 
                      ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' 
                      : 'hover:bg-accent/50'
                  }`}
                >
                  <div className="flex-1">
                    <h3 className={`font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                      {habit.name}
                    </h3>
                    {habit.type === 'numeric' && habit.unit && (
                      <p className="text-sm text-muted-foreground">
                        Meta: {habit.goal} {habit.unit}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {habit.type === 'binary' ? (
                      <Button
                        size="icon"
                        variant={isCompleted ? 'default' : 'outline'}
                        onClick={() => handleToggle(habit.id, habit.name)}
                        disabled={toggleCompletion.isPending}
                        className={isCompleted ? 'bg-green-600 hover:bg-green-700' : ''}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          className="w-20"
                          placeholder="0"
                          onBlur={(e) => handleNumericUpdate(habit.id, e.target.value)}
                          disabled={toggleCompletion.isPending}
                        />
                        <span className="text-sm text-muted-foreground">
                          {habit.unit}
                        </span>
                      </div>
                    )}
                    
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(habit.id, habit.name)}
                      disabled={deleteHabit.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}