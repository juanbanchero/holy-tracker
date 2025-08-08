'use client'

import { useState, useEffect } from 'react'
import { Command, Calendar, TrendingUp } from 'lucide-react'
import { TodayFocus } from '@/components/dashboard/today-focus'
import { WeekOverview } from '@/components/dashboard/week-overview'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { CommandPalette } from '@/components/command-palette'
import { NetworkStatus } from '@/components/network-status'
import { useRouter } from 'next/navigation'
import { useOverallStreak } from '@/lib/hooks/use-stats'

export function DashboardV2Client() {
  const router = useRouter()
  const [commandOpen, setCommandOpen] = useState(false)
  const { data: streakInfo } = useOverallStreak()
  const currentStreak = streakInfo?.currentStreak || 0
  
  // Get current date
  const today = new Date()
  const dayOfWeek = today.toLocaleDateString('es-AR', { weekday: 'long' })
  const formattedDate = today.toLocaleDateString('es-AR', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  })
  
  // State for keyboard shortcuts help
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false)
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandOpen(true)
      }
      
      // Show keyboard help with '?'
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setShowKeyboardHelp(!showKeyboardHelp)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showKeyboardHelp])
  
  return (
    <>
      <NetworkStatus />
      <div className="min-h-screen bg-white dark:bg-black" style={{ paddingTop: 'var(--network-banner-height, 0)' }}>
        {/* Minimalist Header */}
        <header className="border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex items-center justify-between h-14">
              {/* Left side - Title and date */}
              <div className="flex items-center gap-6">
                <h1 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Holy Tracker
                </h1>
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span className="capitalize">{dayOfWeek}</span>
                  <span>·</span>
                  <span>{formattedDate}</span>
                  {currentStreak > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-gray-900 dark:text-gray-100">
                        {currentStreak} días
                      </span>
                    </>
                  )}
                </div>
              </div>
              
              {/* Right side - Simple navigation */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => router.push('/analytics')}
                  className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  title="Análisis"
                >
                  <TrendingUp className="h-4 w-4" />
                </button>
                
                <button
                  onClick={() => router.push('/dashboard/calendar')}
                  className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  title="Calendario"
                >
                  <Calendar className="h-4 w-4" />
                </button>
                
                <div className="w-px h-5 bg-gray-200 dark:bg-gray-800 mx-1" />
                
                <button
                  onClick={() => setCommandOpen(true)}
                  className="flex items-center gap-1.5 px-2 py-1 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  title="Paleta de comandos (⌘K)"
                >
                  <Command className="h-3.5 w-3.5" />
                  <span className="text-xs">⌘K</span>
                </button>
                
                <button
                  onClick={() => setShowKeyboardHelp(true)}
                  className="flex items-center gap-1.5 px-2 py-1 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  title="Atajos de teclado (?)"
                >
                  <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">?</span>
                </button>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content - Single Column Layout */}
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Today's Focus */}
            <div className="lg:col-span-2 space-y-6">
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-950">
                <TodayFocus />
              </div>
              
              {/* Week Overview */}
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-950">
                <WeekOverview />
              </div>
            </div>
            
            {/* Right Column - Quick Actions */}
            <div className="lg:col-span-1">
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-950">
                <QuickActions />
              </div>
            </div>
          </div>
        </main>
      </div>
      
      {/* Command Palette */}
      <CommandPalette 
        open={commandOpen} 
        onOpenChange={setCommandOpen}
      />
      
      {/* Keyboard Shortcuts Help Modal */}
      {showKeyboardHelp && (
        <>
          <div 
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" 
            onClick={() => setShowKeyboardHelp(false)} 
          />
          <div className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2">
            <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-2xl">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Atajos de Teclado
                  </h2>
                  <button
                    onClick={() => setShowKeyboardHelp(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Navegación General
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Abrir paleta de comandos</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">⌘K</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Mostrar esta ayuda</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">?</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Navegar entre elementos</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">Tab</kbd>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Hábitos
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Completar hábito 1-9</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">1-9</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Activar elemento enfocado</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">Enter / Space</kbd>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Métricas
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Registrar métrica 1-9</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">m + 1-9</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Cancelar edición</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">Esc</kbd>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Paleta de Comandos
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Navegar opciones</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">↑ ↓</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Seleccionar opción</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">Enter</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Modo hábitos</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">H</kbd>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Modo métricas</span>
                        <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono">M</kbd>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Tip: Los elementos con scroll se moverán automáticamente cuando navegues con las flechas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}