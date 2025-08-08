'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCreateMetric, useUpdateMetric } from '@/lib/hooks/use-metrics'
import { X } from 'lucide-react'
import { DurationInput } from '@/components/ui/duration-input'
import { ScaleInput } from '@/components/ui/scale-input'
import type { Metric } from '@/lib/types/entities'

interface CreateMetricDialogProps {
  open: boolean
  onClose: () => void
  metric?: Metric | null // For edit mode
}

const METRIC_TYPES = [
  { value: 'numeric', label: 'Número' },
  { value: 'scale', label: 'Escala' },
  { value: 'boolean', label: 'Sí/No' },
  { value: 'duration', label: 'Duración' }
] as const

const ICONS = ['📊', '💪', '😴', '🧠', '⚡', '☕', '💧', '⏱️', '🎯', '❤️', '🌡️', '📈']
const COLORS = ['blue', 'green', 'purple', 'red', 'orange', 'yellow', 'pink', 'cyan']

export function CreateMetricDialog({ open, onClose, metric }: CreateMetricDialogProps) {
  const createMetric = useCreateMetric()
  const updateMetric = useUpdateMetric()
  const isEditMode = !!metric
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'numeric' as 'numeric' | 'scale' | 'boolean' | 'duration',
    unit: '',
    icon: '📊',
    color: 'blue',
    config: {
      min: 1,
      max: 10,
      precision: 0
    }
  })

  // Load metric data in edit mode
  useEffect(() => {
    if (metric) {
      setFormData({
        name: metric.name,
        type: metric.type as any,
        unit: metric.unit || '',
        icon: metric.icon || '📊',
        color: metric.color || 'blue',
        config: metric.config || { min: 1, max: 10, precision: 0 }
      })
    }
  }, [metric])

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
      const metricData: any = {
        name: formData.name,
        type: formData.type,
        unit: formData.type === 'numeric' || formData.type === 'duration' ? formData.unit : undefined,
        icon: formData.icon,
        color: formData.color,
        config: formData.type === 'scale' ? {
          min: formData.config.min,
          max: formData.config.max
        } : formData.type === 'numeric' ? {
          precision: formData.config.precision
        } : undefined
      }
      
      if (isEditMode && metric) {
        await updateMetric.mutateAsync({ id: metric.id, ...metricData })
      } else {
        await createMetric.mutateAsync(metricData)
      }
      
      onClose()
      // Reset form
      setFormData({
        name: '',
        type: 'numeric',
        unit: '',
        icon: '📊',
        color: 'blue',
        config: {
          min: 1,
          max: 10,
          precision: 0
        }
      })
    } catch (error) {
      console.error('Error saving metric:', error)
    }
  }, [formData, isEditMode, metric, createMetric, updateMetric, onClose])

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
            {isEditMode ? 'Editar Métrica' : 'Nueva Métrica'}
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
              placeholder="Ej: Peso, Sueño, Ánimo"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 focus:border-transparent"
              autoFocus
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Tipo
            </label>
            <div className="grid grid-cols-4 gap-1">
              {METRIC_TYPES.map(type => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: type.value })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    formData.type === type.value
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Unit (for numeric and duration) */}
          {(formData.type === 'numeric' || formData.type === 'duration') && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Unidad
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder={formData.type === 'duration' ? 'Ej: min, hrs' : 'Ej: kg, km, €'}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
              />
            </div>
          )}

          {/* Scale config */}
          {formData.type === 'scale' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Rango
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.config.min}
                      onChange={(e) => setFormData({
                        ...formData,
                        config: { ...formData.config, min: parseInt(e.target.value) || 1 }
                      })}
                      className="w-16 px-2 py-1.5 text-sm text-center bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
                    />
                    <span className="text-xs text-gray-500">a</span>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.config.max}
                      onChange={(e) => setFormData({
                        ...formData,
                        config: { ...formData.config, max: parseInt(e.target.value) || 10 }
                      })}
                      className="w-16 px-2 py-1.5 text-sm text-center bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
                    />
                  </div>
                </div>
              </div>
              
              {/* Preview */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Vista previa
                </label>
                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-md">
                  <ScaleInput
                    value={Math.ceil((formData.config.min + formData.config.max) / 2)}
                    onChange={() => {}}
                    min={formData.config.min}
                    max={formData.config.max}
                    disabled
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Duration preview */}
          {formData.type === 'duration' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Vista previa del formato de entrada
              </label>
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-md">
                <DurationInput
                  value={90}
                  onChange={() => {}}
                  placeholder="Ejemplo: 1:30 para 1h 30m"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-2">
                  Formatos aceptados: 1:30, 1.5, 90 (minutos)
                </p>
              </div>
            </div>
          )}
          
          {/* Boolean preview */}
          {formData.type === 'boolean' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Vista previa
              </label>
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-md">
                <div className="flex items-center gap-3">
                  <button className="px-3 py-1.5 text-sm bg-green-500 text-white rounded-md">
                    Sí
                  </button>
                  <button className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md">
                    No
                  </button>
                </div>
              </div>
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
              disabled={!formData.name.trim() || createMetric.isPending || updateMetric.isPending}
              className="px-4 py-1.5 text-sm font-medium bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {createMetric.isPending || updateMetric.isPending 
                ? 'Guardando...' 
                : isEditMode 
                ? 'Guardar Cambios' 
                : 'Crear Métrica'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}