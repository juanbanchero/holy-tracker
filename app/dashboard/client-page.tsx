'use client'

import { useState } from 'react'
import { HabitForm } from '@/components/habit-form'
import { HabitList } from '@/components/habit-list'
import { StatsDashboard } from '@/components/stats-dashboard'
import { useHabits } from '@/lib/hooks/use-habits'

export function DashboardClient() {
  const { data: habits = [] } = useHabits()
  const [completions, setCompletions] = useState<Record<string, boolean>>({})
  const [showForm, setShowForm] = useState(false)
  
  return (
    <>
      <StatsDashboard habits={habits} completions={completions} />
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <HabitList />
        </div>
        
        <div>
          {showForm ? (
            <HabitForm onSuccess={() => setShowForm(false)} />
          ) : (
            <div className="space-y-4">
              <HabitForm />
            </div>
          )}
        </div>
      </div>
    </>
  )
}