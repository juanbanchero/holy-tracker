'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { 
  Search, Plus, Target, Activity, CheckCircle2, 
  BarChart3, Calendar, Settings, Hash, ChevronRight,
  Clock, Home, LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { CreateHabitDialog } from '@/components/create-habit-dialog'
import { CreateMetricDialog } from '@/components/create-metric-dialog'
import { CreateGoalDialog } from '@/components/create-goal-dialog'
import { DurationInput } from '@/components/ui/duration-input'
import { ScaleInput } from '@/components/ui/scale-input'
import { useHabits, useToggleCompletion } from '@/lib/hooks/use-habits'
import { useMetrics, useRecordMetric } from '@/lib/hooks/use-metrics'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type CommandCategory = 'action' | 'navigation' | 'quick' | 'search'
type CommandMode = 'default' | 'habits' | 'metrics' | 'create'

interface Command {
  id: string
  name: string
  description?: string
  icon?: any
  shortcut?: string
  category: CommandCategory
  action: () => void
  keywords?: string[]
}

interface QuickEntry {
  id: string
  type: 'habit' | 'metric' | 'goal'
  name: string
  value?: any
  completed?: boolean
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mode, setMode] = useState<CommandMode>('default')
  const [metricValue, setMetricValue] = useState('')
  const [selectedMetricId, setSelectedMetricId] = useState<string | null>(null)
  
  // Dialog states
  const [showHabitDialog, setShowHabitDialog] = useState(false)
  const [showMetricDialog, setShowMetricDialog] = useState(false)
  const [showGoalDialog, setShowGoalDialog] = useState(false)
  
  // Data hooks
  const { data: habits = [] } = useHabits()
  const { data: metrics = [] } = useMetrics()
  const toggleCompletion = useToggleCompletion()
  const recordMetric = useRecordMetric()
  
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  
  // Commands grouped by category
  const commands = useMemo<Command[]>(() => {
    const baseCommands: Command[] = [
      // Quick Actions
      {
        id: 'quick-habit',
        name: 'Completar Hábito',
        description: 'Marca un hábito como completado',
        icon: CheckCircle2,
        shortcut: 'H',
        category: 'quick',
        action: () => setMode('habits'),
        keywords: ['habit', 'complete', 'mark', 'check']
      },
      {
        id: 'quick-metric',
        name: 'Registrar Métrica',
        description: 'Registra un valor de métrica',
        icon: Hash,
        shortcut: 'M',
        category: 'quick',
        action: () => setMode('metrics'),
        keywords: ['metric', 'log', 'record', 'value']
      },
      
      // Create Actions
      {
        id: 'new-habit',
        name: 'Nuevo Hábito',
        description: 'Crea un nuevo hábito',
        icon: Plus,
        shortcut: '⌘H',
        category: 'action',
        action: () => {
          onOpenChange(false)
          setShowHabitDialog(true)
        },
        keywords: ['new', 'create', 'add', 'habit']
      },
      {
        id: 'new-metric',
        name: 'Nueva Métrica',
        description: 'Crea una nueva métrica',
        icon: Activity,
        shortcut: '⌘M',
        category: 'action',
        action: () => {
          onOpenChange(false)
          setShowMetricDialog(true)
        },
        keywords: ['new', 'create', 'add', 'metric']
      },
      {
        id: 'new-goal',
        name: 'Nuevo Objetivo',
        description: 'Crea un nuevo objetivo',
        icon: Target,
        shortcut: '⌘G',
        category: 'action',
        action: () => {
          onOpenChange(false)
          setShowGoalDialog(true)
        },
        keywords: ['new', 'create', 'add', 'goal', 'objective']
      },
      
      // Navigation
      {
        id: 'go-dashboard',
        name: 'Ir a Dashboard',
        icon: Home,
        shortcut: 'G D',
        category: 'navigation',
        action: () => {
          router.push('/dashboard')
          onOpenChange(false)
        },
        keywords: ['dashboard', 'home', 'main']
      },
      {
        id: 'go-analytics',
        name: 'Ir a Análisis',
        icon: BarChart3,
        shortcut: 'G A',
        category: 'navigation',
        action: () => {
          router.push('/analytics')
          onOpenChange(false)
        },
        keywords: ['analytics', 'stats', 'charts']
      },
      {
        id: 'go-calendar',
        name: 'Ir a Calendario',
        icon: Calendar,
        shortcut: 'G C',
        category: 'navigation',
        action: () => {
          router.push('/dashboard/calendar')
          onOpenChange(false)
        },
        keywords: ['calendar', 'dates', 'schedule']
      },
      {
        id: 'go-settings',
        name: 'Ir a Configuración',
        icon: Settings,
        shortcut: 'G S',
        category: 'navigation',
        action: () => {
          router.push('/settings')
          onOpenChange(false)
        },
        keywords: ['settings', 'config', 'preferences']
      },
      {
        id: 'logout',
        name: 'Cerrar Sesión',
        icon: LogOut,
        category: 'action',
        action: () => {
          router.push('/logout')
          onOpenChange(false)
        },
        keywords: ['logout', 'exit', 'signout']
      }
    ]
    
    // Add habit commands when in habit mode
    if (mode === 'habits') {
      return habits.map(habit => ({
        id: `habit-${habit.id}`,
        name: habit.name,
        description: 'Click para completar',
        icon: CheckCircle2,
        category: 'search' as CommandCategory,
        action: () => {
          toggleCompletion.mutate({ habitId: habit.id, date: today })
          onOpenChange(false)
        }
      }))
    }
    
    // Add metric commands when in metric mode
    if (mode === 'metrics') {
      return metrics.map(metric => ({
        id: `metric-${metric.id}`,
        name: metric.name,
        description: `Tipo: ${metric.type}${metric.unit ? ` (${metric.unit})` : ''}`,
        icon: Activity,
        category: 'search' as CommandCategory,
        action: () => {
          setSelectedMetricId(metric.id)
          // For boolean metrics, toggle immediately
          if ((metric as any).type === 'boolean') {
            recordMetric.mutate({
              metricId: metric.id,
              value: '1',
              date: todayStr
            })
            onOpenChange(false)
          }
        }
      }))
    }
    
    return baseCommands
  }, [mode, habits, metrics, today, todayStr, toggleCompletion, recordMetric, router, onOpenChange])
  
  // Filter commands based on search
  const filteredCommands = useMemo(() => {
    if (!search) return commands
    
    const searchLower = search.toLowerCase()
    return commands.filter(cmd => 
      cmd.name.toLowerCase().includes(searchLower) ||
      cmd.description?.toLowerCase().includes(searchLower) ||
      cmd.keywords?.some(k => k.includes(searchLower))
    )
  }, [commands, search])
  
  // Group commands by category for display
  const groupedCommands = useMemo(() => {
    const groups: Record<CommandCategory, Command[]> = {
      quick: [],
      action: [],
      navigation: [],
      search: []
    }
    
    filteredCommands.forEach(cmd => {
      groups[cmd.category].push(cmd)
    })
    
    return groups
  }, [filteredCommands])
  
  // Scroll selected item into view
  useEffect(() => {
    if (!open || filteredCommands.length === 0) return
    
    const selectedElement = document.querySelector(`[data-command-index="${selectedIndex}"]`)
    if (selectedElement) {
      selectedElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest',
        inline: 'nearest' 
      })
    }
  }, [selectedIndex, open, filteredCommands.length])
  
  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return
    
    const handleKeyDown = (e: KeyboardEvent) => {
      // Navigation
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < filteredCommands.length - 1 ? prev + 1 : 0
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredCommands.length - 1
        )
      } else if (e.key === 'Enter') {
        e.preventDefault()
        
        // Handle metric value input
        if (selectedMetricId && metricValue) {
          recordMetric.mutate({
            metricId: selectedMetricId,
            value: metricValue,
            date: todayStr
          })
          onOpenChange(false)
          return
        }
        
        // Execute selected command
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action()
        }
      } else if (e.key === 'Escape') {
        if (mode !== 'default') {
          setMode('default')
          setSelectedMetricId(null)
          setMetricValue('')
        } else {
          onOpenChange(false)
        }
      }
      
      // Quick shortcuts
      if (!e.metaKey && !e.ctrlKey) {
        if (e.key === 'h' && mode === 'default') {
          e.preventDefault()
          setMode('habits')
        } else if (e.key === 'm' && mode === 'default') {
          e.preventDefault()
          setMode('metrics')
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, filteredCommands, selectedIndex, onOpenChange, mode, selectedMetricId, metricValue, recordMetric, todayStr])
  
  // Reset state when closed
  useEffect(() => {
    if (!open) {
      setSearch('')
      setSelectedIndex(0)
      setMode('default')
      setSelectedMetricId(null)
      setMetricValue('')
    }
  }, [open])
  
  if (!open) return null
  
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      
      <div className="fixed left-1/2 top-24 z-50 w-full max-w-2xl -translate-x-1/2">
        <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center flex-1 px-4 py-3">
              <Search className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0" />
              
              {selectedMetricId ? (
                <div className="flex items-center gap-2 flex-1">
                  {(() => {
                    const selectedMetric = metrics.find(m => m.id === selectedMetricId)
                    if (!selectedMetric) return null
                    
                    return (
                      <>
                        <span className="text-sm text-gray-500">
                          {selectedMetric.name}:
                        </span>
                        
                        {/* Different inputs based on metric type */}
                        {selectedMetric.type === 'duration' ? (
                          <DurationInput
                            value={parseFloat(metricValue) || 0}
                            onChange={(value) => setMetricValue(value.toString())}
                            className="flex-1 !border-0 !bg-transparent !px-0 focus:!ring-0"
                            autoFocus
                          />
                        ) : selectedMetric.type === 'scale' ? (
                          <div className="flex-1">
                            <ScaleInput
                              value={parseFloat(metricValue) || (selectedMetric.config as any)?.min || 1}
                              onChange={(value) => {
                                setMetricValue(value.toString())
                                // Auto-submit for scale
                                setTimeout(() => {
                                  recordMetric.mutate({
                                    metricId: selectedMetricId,
                                    value: value.toString(),
                                    date: todayStr
                                  })
                                  onOpenChange(false)
                                }, 100)
                              }}
                              min={(selectedMetric.config as any)?.min || 1}
                              max={(selectedMetric.config as any)?.max || 5}
                            />
                          </div>
                        ) : selectedMetric.type === 'boolean' ? (
                          <div className="flex items-center gap-2 flex-1">
                            <button
                              onClick={() => {
                                recordMetric.mutate({
                                  metricId: selectedMetricId,
                                  value: '1',
                                  date: todayStr
                                })
                                onOpenChange(false)
                              }}
                              className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                            >
                              Sí
                            </button>
                            <button
                              onClick={() => {
                                recordMetric.mutate({
                                  metricId: selectedMetricId,
                                  value: '0',
                                  date: todayStr
                                })
                                onOpenChange(false)
                              }}
                              className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded hover:bg-gray-300 dark:hover:bg-gray-700"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <input
                            type="number"
                            step="0.1"
                            value={metricValue}
                            onChange={(e) => setMetricValue(e.target.value)}
                            placeholder="Ingresa el valor..."
                            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none"
                            autoFocus
                          />
                        )}
                      </>
                    )
                  })()}
                </div>
              ) : (
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    mode === 'habits' ? 'Buscar hábitos...' :
                    mode === 'metrics' ? 'Buscar métricas...' :
                    'Buscar comandos...'
                  }
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none"
                  autoFocus
                />
              )}
            </div>
            
            {/* Mode indicator */}
            {mode !== 'default' && (
              <div className="px-3 py-1 mr-3 bg-gray-100 dark:bg-gray-900 rounded text-xs text-gray-600 dark:text-gray-400">
                {mode === 'habits' ? 'Hábitos' : 'Métricas'}
              </div>
            )}
          </div>
          
          {/* Commands List */}
          <div className="max-h-96 overflow-y-auto">
            {filteredCommands.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-500">
                No se encontraron resultados
              </div>
            ) : (
              <div className="py-2">
                {/* Quick Actions */}
                {mode === 'default' && groupedCommands.quick.length > 0 && (
                  <div>
                    <div className="px-3 py-1 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones Rápidas
                    </div>
                    {groupedCommands.quick.map((cmd, idx) => {
                      const globalIndex = filteredCommands.findIndex(c => c.id === cmd.id)
                      return (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selectedIndex === globalIndex}
                          onClick={() => cmd.action()}
                          index={globalIndex}
                        />
                      )
                    })}
                  </div>
                )}
                
                {/* Actions */}
                {mode === 'default' && groupedCommands.action.length > 0 && (
                  <div>
                    <div className="px-3 py-1 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </div>
                    {groupedCommands.action.map((cmd, idx) => {
                      const globalIndex = filteredCommands.findIndex(c => c.id === cmd.id)
                      return (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selectedIndex === globalIndex}
                          onClick={() => cmd.action()}
                          index={globalIndex}
                        />
                      )
                    })}
                  </div>
                )}
                
                {/* Navigation */}
                {mode === 'default' && groupedCommands.navigation.length > 0 && (
                  <div>
                    <div className="px-3 py-1 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Navegación
                    </div>
                    {groupedCommands.navigation.map((cmd, idx) => {
                      const globalIndex = filteredCommands.findIndex(c => c.id === cmd.id)
                      return (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selectedIndex === globalIndex}
                          onClick={() => cmd.action()}
                          index={globalIndex}
                        />
                      )
                    })}
                  </div>
                )}
                
                {/* Search Results */}
                {(mode === 'habits' || mode === 'metrics') && groupedCommands.search.length > 0 && (
                  <div>
                    {groupedCommands.search.map((cmd, idx) => {
                      const globalIndex = filteredCommands.findIndex(c => c.id === cmd.id)
                      return (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selectedIndex === globalIndex}
                          onClick={() => cmd.action()}
                          index={globalIndex}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Footer with hints */}
          <div className="border-t border-gray-200 dark:border-gray-800 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span>↑↓ Navegar</span>
              <span>↵ Seleccionar</span>
              <span>esc Cerrar</span>
            </div>
            {mode === 'default' && (
              <div className="flex items-center gap-4">
                <span>H Hábitos</span>
                <span>M Métricas</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Creation Dialogs */}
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

// Command Item Component
function CommandItem({ 
  command, 
  isSelected, 
  onClick,
  index 
}: { 
  command: Command
  isSelected: boolean
  onClick: () => void
  index: number 
}) {
  const Icon = command.icon
  
  return (
    <button
      onClick={onClick}
      data-command-index={index}
      className={cn(
        "w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors",
        isSelected
          ? "bg-gray-100 dark:bg-gray-900"
          : "hover:bg-gray-50 dark:hover:bg-gray-900/50"
      )}
    >
      <div className="flex items-center gap-3">
        {Icon && <Icon className="h-4 w-4 text-gray-400 flex-shrink-0" />}
        <div>
          <div className="text-sm text-gray-900 dark:text-gray-100">
            {command.name}
          </div>
          {command.description && (
            <div className="text-xs text-gray-500 mt-0.5">
              {command.description}
            </div>
          )}
        </div>
      </div>
      
      {command.shortcut && (
        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-[10px] font-mono text-gray-500">
          {command.shortcut}
        </kbd>
      )}
    </button>
  )
}