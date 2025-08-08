'use client'

import { useState } from 'react'
import { Plus, Target, Activity } from 'lucide-react'
import { CreateHabitDialog } from '@/components/create-habit-dialog'
import { CreateMetricDialog } from '@/components/create-metric-dialog'
import { CreateGoalDialog } from '@/components/create-goal-dialog'

export function QuickActions() {
  const [showHabitDialog, setShowHabitDialog] = useState(false)
  const [showMetricDialog, setShowMetricDialog] = useState(false)
  const [showGoalDialog, setShowGoalDialog] = useState(false)
  
  return (
    <>
      <div className="p-6 space-y-2">
        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
          ACCIONES RÁPIDAS
        </h3>
        
        <button
          onClick={() => setShowHabitDialog(true)}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-900 rounded transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nuevo hábito
        </button>
        
        <button
          onClick={() => setShowMetricDialog(true)}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-900 rounded transition-colors"
        >
          <Activity className="h-4 w-4" />
          Nueva métrica
        </button>
        
        <button
          onClick={() => setShowGoalDialog(true)}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-900 rounded transition-colors"
        >
          <Target className="h-4 w-4" />
          Nuevo objetivo
        </button>
      </div>
      
      {/* Dialogs */}
      {showHabitDialog && (
        <CreateHabitDialog 
          open={showHabitDialog} 
          onClose={() => setShowHabitDialog(false)} 
        />
      )}
      
      <CreateMetricDialog 
        open={showMetricDialog} 
        onClose={() => setShowMetricDialog(false)} 
      />
      
      <CreateGoalDialog 
        open={showGoalDialog} 
        onClose={() => setShowGoalDialog(false)} 
      />
    </>
  )
}