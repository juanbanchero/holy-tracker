'use client'

import { useEffect, useState } from 'react'
import { CreateHabitDialog } from '@/components/create-habit-dialog'
import { CreateMetricDialog } from '@/components/create-metric-dialog'
import { CreateGoalDialog } from '@/components/create-goal-dialog'

/**
 * Global keyboard shortcuts provider
 * 
 * Shortcuts:
 * - ⌘+H: New Habit
 * - ⌘+M: New Metric
 * - ⌘+G: New Goal
 * - ⌘+K: Command Palette (handled elsewhere)
 */
export function KeyboardShortcuts() {
  const [showHabitDialog, setShowHabitDialog] = useState(false)
  const [showMetricDialog, setShowMetricDialog] = useState(false)
  const [showGoalDialog, setShowGoalDialog] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for cmd/ctrl key
      if (!(e.metaKey || e.ctrlKey)) return
      
      // Prevent default for our shortcuts
      switch (e.key.toLowerCase()) {
        case 'h':
          e.preventDefault()
          setShowHabitDialog(true)
          break
        case 'm':
          e.preventDefault()
          setShowMetricDialog(true)
          break
        case 'g':
          e.preventDefault()
          setShowGoalDialog(true)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      <CreateHabitDialog
        open={showHabitDialog}
        onClose={() => setShowHabitDialog(false)}
      />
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

/**
 * Keyboard shortcuts help tooltip
 * Shows available shortcuts in a small overlay
 */
export function KeyboardShortcutsHelp() {
  const shortcuts = [
    { keys: '⌘K', description: 'Paleta de comandos' },
    { keys: '⌘H', description: 'Nuevo hábito' },
    { keys: '⌘M', description: 'Nueva métrica' },
    { keys: '⌘G', description: 'Nuevo objetivo' },
    { keys: '⌘↵', description: 'Guardar formulario' },
    { keys: 'Esc', description: 'Cerrar/Cancelar' },
    { keys: '1-9', description: 'Completar hábito' },
  ]

  return (
    <div className="fixed bottom-4 right-4 p-3 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm max-w-xs">
      <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
        Atajos de teclado
      </h4>
      <div className="space-y-1">
        {shortcuts.map(({ keys, description }) => (
          <div key={keys} className="flex items-center justify-between text-xs">
            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">
              {keys}
            </kbd>
            <span className="text-gray-500 dark:text-gray-400 ml-3">
              {description}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}