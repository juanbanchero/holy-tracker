'use client'

import { useHabits, useDeleteHabit, useToggleCompletion } from '@/lib/hooks/use-habits'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, X, Trash2, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

export function HabitList() {
  const { data: habits, isLoading } = useHabits()
  const deleteHabit = useDeleteHabit()
  const toggleCompletion = useToggleCompletion()
  
  const today = format(new Date(), 'yyyy-MM-dd')
  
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
            No habits yet. Create your first habit to get started!
          </p>
        </CardContent>
      </Card>
    )
  }
  
  const handleToggle = async (habitId: string, currentValue?: number) => {
    const newValue = currentValue === 1 ? 0 : 1
    await toggleCompletion.mutateAsync({
      habitId,
      date: today,
      value: newValue,
    })
  }
  
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this habit?')) {
      await deleteHabit.mutateAsync(id)
    }
  }
  
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Today's Habits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="font-medium">{habit.name}</h3>
                  {habit.type === 'numeric' && habit.unit && (
                    <p className="text-sm text-muted-foreground">
                      Goal: {habit.goal} {habit.unit}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {habit.type === 'binary' ? (
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => handleToggle(habit.id, 0)}
                      disabled={toggleCompletion.isPending}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Input
                      type="number"
                      className="w-20"
                      placeholder="0"
                      disabled={toggleCompletion.isPending}
                    />
                  )}
                  
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(habit.id)}
                    disabled={deleteHabit.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

import { Input } from '@/components/ui/input'