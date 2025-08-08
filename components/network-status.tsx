/**
 * Network status monitor component for Holy Tracker
 * Shows banner when offline and pending operations
 */

'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wifi, WifiOff, Cloud, CloudOff, RefreshCw, X } from 'lucide-react'
import { useOfflineQueue, queueEvents } from '@/lib/offline-queue'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/lib/hooks/use-toast'
import { ERROR_MESSAGES } from '@/lib/error-handler'

export function NetworkStatus() {
  const {
    isOnline,
    isSyncing,
    queueLength,
    oldestItem,
    syncNow,
    clearQueue
  } = useOfflineQueue()
  
  const [showBanner, setShowBanner] = React.useState(false)
  const [dismissedOffline, setDismissedOffline] = React.useState(false)
  const { success, warning, error, info } = useToast()
  
  // Listen for queue events to show toasts
  React.useEffect(() => {
    // Only setup listeners on client side
    if (typeof window === 'undefined') return
    
    const handleStatusChange = (event: CustomEvent) => {
      const { type, message } = event.detail
      if (type === 'online') {
        success(ERROR_MESSAGES.CONNECTION_RESTORED, ERROR_MESSAGES.SYNCING)
      } else if (type === 'offline') {
        warning(ERROR_MESSAGES.OFFLINE, 'Los cambios se guardarán localmente')
      }
    }
    
    const handleSyncSuccess = (event: CustomEvent) => {
      const { message } = event.detail
      success('Sincronizado', message)
    }
    
    const handleSyncError = (event: CustomEvent) => {
      const { message } = event.detail
      error('Error de sincronización', message)
    }
    
    const handleSyncStart = (event: CustomEvent) => {
      const { count } = event.detail
      info('Sincronizando', `${count} operaciones pendientes`)
    }
    
    queueEvents.addEventListener('status-change', handleStatusChange as EventListener)
    queueEvents.addEventListener('sync-success', handleSyncSuccess as EventListener)
    queueEvents.addEventListener('sync-error', handleSyncError as EventListener)
    queueEvents.addEventListener('sync-start', handleSyncStart as EventListener)
    
    return () => {
      queueEvents.removeEventListener('status-change', handleStatusChange as EventListener)
      queueEvents.removeEventListener('sync-success', handleSyncSuccess as EventListener)
      queueEvents.removeEventListener('sync-error', handleSyncError as EventListener)
      queueEvents.removeEventListener('sync-start', handleSyncStart as EventListener)
    }
  }, [success, warning, error, info])
  
  // Show banner when offline or has pending operations
  React.useEffect(() => {
    if (!isOnline && !dismissedOffline) {
      setShowBanner(true)
    } else if (isOnline && queueLength > 0) {
      setShowBanner(true)
      setDismissedOffline(false) // Reset dismissed state when back online
    } else if (isOnline && queueLength === 0) {
      // Hide banner after a delay when everything is synced
      const timer = setTimeout(() => {
        setShowBanner(false)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [isOnline, queueLength, dismissedOffline])
  
  // Calculate time since oldest item
  const getTimeSinceOldest = () => {
    if (!oldestItem) return null
    
    const diff = Date.now() - oldestItem
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    
    if (hours > 0) {
      return `hace ${hours} hora${hours > 1 ? 's' : ''}`
    } else if (minutes > 0) {
      return `hace ${minutes} minuto${minutes > 1 ? 's' : ''}`
    } else {
      return 'recién'
    }
  }
  
  const timeSinceOldest = getTimeSinceOldest()
  
  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ 
            type: 'spring',
            damping: 20,
            stiffness: 300
          }}
          className={cn(
            "fixed top-0 left-0 right-0 z-50",
            "border-b backdrop-blur-md",
            isOnline 
              ? "bg-yellow-500/10 border-yellow-500/20" 
              : "bg-red-500/10 border-red-500/20"
          )}
        >
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between h-12">
              {/* Left side - Status info */}
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full",
                  isOnline
                    ? "bg-yellow-500/20"
                    : "bg-red-500/20"
                )}>
                  {isSyncing ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <RefreshCw className={cn(
                        "h-4 w-4",
                        isOnline ? "text-yellow-500" : "text-red-500"
                      )} />
                    </motion.div>
                  ) : isOnline ? (
                    <Cloud className="h-4 w-4 text-yellow-500" />
                  ) : (
                    <CloudOff className="h-4 w-4 text-red-500" />
                  )}
                </div>
                
                {/* Status text */}
                <div className="flex flex-col">
                  <p className={cn(
                    "text-sm font-medium",
                    isOnline ? "text-yellow-600" : "text-red-600"
                  )}>
                    {!isOnline ? (
                      'Sin conexión'
                    ) : isSyncing ? (
                      'Sincronizando...'
                    ) : queueLength > 0 ? (
                      `${queueLength} ${queueLength === 1 ? 'operación pendiente' : 'operaciones pendientes'}`
                    ) : (
                      'Todo sincronizado'
                    )}
                  </p>
                  
                  {/* Additional info */}
                  {!isOnline && (
                    <p className="text-xs text-zinc-500">
                      Los cambios se guardarán localmente
                    </p>
                  )}
                  
                  {isOnline && queueLength > 0 && timeSinceOldest && !isSyncing && (
                    <p className="text-xs text-zinc-500">
                      Pendiente {timeSinceOldest}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Right side - Actions */}
              <div className="flex items-center gap-2">
                {/* Sync now button */}
                {isOnline && queueLength > 0 && !isSyncing && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={syncNow}
                    className="h-7 text-xs"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Sincronizar ahora
                  </Button>
                )}
                
                {/* Clear queue button (only in development) */}
                {process.env.NODE_ENV === 'development' && queueLength > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (confirm('¿Borrar todas las operaciones pendientes?')) {
                        clearQueue()
                      }
                    }}
                    className="h-7 text-xs text-red-500 hover:text-red-600"
                  >
                    Limpiar cola
                  </Button>
                )}
                
                {/* Dismiss button */}
                {!isOnline && (
                  <button
                    onClick={() => {
                      setDismissedOffline(true)
                      setShowBanner(false)
                    }}
                    className="p-1 rounded hover:bg-white/10 transition-colors"
                  >
                    <X className="h-4 w-4 text-zinc-400" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Mini indicator for always showing connection status
export function NetworkIndicator() {
  const { isOnline, queueLength } = useOfflineQueue()
  
  if (isOnline && queueLength === 0) {
    return null // Don't show when everything is normal
  }
  
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-full shadow-lg",
          "backdrop-blur-md border",
          isOnline
            ? "bg-yellow-500/10 border-yellow-500/20"
            : "bg-red-500/10 border-red-500/20"
        )}
      >
        {isOnline ? (
          <>
            <Cloud className="h-4 w-4 text-yellow-500" />
            <span className="text-xs text-yellow-600 font-medium">
              {queueLength} pendiente{queueLength > 1 ? 's' : ''}
            </span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-red-500" />
            <span className="text-xs text-red-600 font-medium">
              Sin conexión
            </span>
          </>
        )}
      </motion.div>
    </div>
  )
}

// Hook to check network status
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = React.useState(true)
  
  React.useEffect(() => {
    // Only check on client side
    if (typeof window === 'undefined') return
    
    // Check initial status
    setIsOnline(navigator.onLine)
    
    // Listen for changes
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])
  
  return isOnline
}