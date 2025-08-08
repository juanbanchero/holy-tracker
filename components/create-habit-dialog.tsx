'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCreateHabit, useUpdateHabit } from '@/lib/hooks/use-habits'
import { X } from 'lucide-react'
import type { Habit, CreateHabitInput, UpdateHabitInput } from '@/lib/types/entities'

interface CreateHabitDialogProps {
  open: boolean
  onClose: () => void
  habit?: Habit | null // For edit mode
}

const FREQUENCY_TYPES = [
  { value: 'daily', label: 'Diario' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensual' }
] as const

const ICONS = ['🏃', '💪', '📚', '🧘', '💊', '💧', '🎯', '✍️', '🎨', '🎵', '🌱', '☀️']
const COLORS = ['blue', 'green', 'purple', 'red', 'orange', 'yellow', 'pink', 'cyan']

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dom' },
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mié' },
  { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' },
  { value: 6, label: 'Sáb' }
]

export function CreateHabitDialog({ open, onClose, habit }: CreateHabitDialogProps) {
  const createHabit = useCreateHabit()
  const updateHabit = useUpdateHabit()
  const isEditMode = !!habit
  
  const [formData, setFormData] = useState<CreateHabitInput & { description?: string, reminderTime?: string | null }>({
    name: '',
    description: '',
    frequencyType: 'daily',
    frequencyTarget: 1,
    frequencyDays: undefined,
    icon: '🎯',
    color: 'blue',
    reminderTime: null,
    displayOrder: 0
  })

  // Load habit data in edit mode
  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name,
        description: (habit as any).description || '',
        frequencyType: habit.frequencyType,
        frequencyTarget: habit.frequencyTarget,
        frequencyDays: habit.frequencyDays ? Array.from({ length: 7 }, (_, i) => 
          (habit.frequencyDays! & (1 << i)) !== 0 ? i : null
        ).filter(d => d !== null) as number[] : undefined,
        icon: habit.icon || '🎯',
        color: habit.color || 'blue',
        reminderTime: (habit as any).reminderTime,
        displayOrder: habit.displayOrder || 0
      })
    }
  }, [habit])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return
      
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        handleSubmit()
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, formData]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = useCallback(async () => {
    if (!formData.name.trim()) return
    
    try {
      if (isEditMode && habit) {
        const updateData: UpdateHabitInput = {
          name: formData.name,
          frequencyType: formData.frequencyType,
          frequencyTarget: formData.frequencyTarget,
          frequencyDays: formData.frequencyDays,
          icon: formData.icon,
          color: formData.color,
          displayOrder: formData.displayOrder
        }
        await updateHabit.mutateAsync({ id: habit.id, ...updateData })
      } else {
        await createHabit.mutateAsync(formData)
      }
      
      onClose()
      // Reset form
      setFormData({
        name: '',
        description: '',
        frequencyType: 'daily',
        frequencyTarget: 1,
        frequencyDays: undefined,
        icon: '🎯',
        color: 'blue',
        reminderTime: null,
        displayOrder: 0
      })
    } catch (error) {
      console.error('Error saving habit:', error)
    }
  }, [formData, isEditMode, habit, createHabit, updateHabit, onClose])

  const toggleDay = (day: number) => {
    const currentDays = formData.frequencyDays || []
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day].sort()
    setFormData({ ...formData, frequencyDays: newDays.length > 0 ? newDays : undefined })
  }

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-50"
        onClick={onClose}
      />
      
      {/* Dialog */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm z-50">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-base font-medium text-gray-900 dark:text-gray-100">
            {isEditMode ? 'Editar Hábito' : 'Nuevo Hábito'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nombre
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Meditar, Ejercicio, Leer"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 focus:border-transparent"
              autoFocus
            />
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Frecuencia
            </label>
            <div className="flex gap-2">
              {FREQUENCY_TYPES.map(type => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ 
                    ...formData, 
                    frequencyType: type.value,
                    frequencyTarget: type.value === 'daily' ? 1 : 
                                   type.value === 'weekly' ? 3 : 1
                  })}
                  className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    formData.frequencyType === type.value
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target Days (for weekly) */}
          {formData.frequencyType === 'weekly' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Días objetivo ({formData.frequencyTarget} por semana)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={formData.frequencyTarget}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    frequencyTarget: Math.min(7, Math.max(1, parseInt(e.target.value) || 1))
                  })}
                  className="w-16 px-2 py-1.5 text-sm text-center bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
                />
                <span className="text-xs text-gray-500 dark:text-gray-400">veces por semana</span>
              </div>
              
              {/* Optional: specific days */}
              <div className="mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">Días específicos (opcional)</span>
                <div className="flex gap-1 mt-1">
                  {DAYS_OF_WEEK.map(day => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors ${
                        formData.frequencyDays?.includes(day.value)
                          ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                          : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Target (for monthly) */}
          {formData.frequencyType === 'monthly' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Veces por mes
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.frequencyTarget}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  frequencyTarget: Math.min(31, Math.max(1, parseInt(e.target.value) || 1))
                })}
                className="w-20 px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
              />
            </div>
          )}

          {/* Icon */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Icono
            </label>
            <div className="flex flex-wrap gap-1">
              {ICONS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon })}
                  className={`w-8 h-8 flex items-center justify-center text-base rounded transition-colors ${
                    formData.icon === icon
                      ? 'bg-gray-100 dark:bg-gray-800'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-900'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Color
            </label>
            <div className="flex gap-1">
              {COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    formData.color === color
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-400 dark:text-gray-500">
            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">⌘</kbd>
            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs ml-0.5">↵</kbd>
            <span className="ml-1.5">para guardar</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!formData.name.trim() || createHabit.isPending || updateHabit.isPending}
              className="px-4 py-1.5 text-sm font-medium bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {createHabit.isPending || updateHabit.isPending 
                ? 'Guardando...' 
                : isEditMode 
                ? 'Guardar Cambios' 
                : 'Crear Hábito'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}