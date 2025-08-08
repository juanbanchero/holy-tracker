/**
 * Beautiful confirmation dialog component using Framer Motion
 * Supports different severity levels and keyboard navigation
 */

'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Info, AlertCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export type ConfirmDialogSeverity = 'info' | 'warning' | 'danger'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  severity?: ConfirmDialogSeverity
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void | Promise<void>
  onCancel?: () => void
  loading?: boolean
}

const severityConfig = {
  info: {
    icon: Info,
    iconColor: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    confirmColor: 'bg-blue-600 hover:bg-blue-700',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    confirmColor: 'bg-yellow-600 hover:bg-yellow-700',
  },
  danger: {
    icon: AlertCircle,
    iconColor: 'text-red-500',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    confirmColor: 'bg-red-600 hover:bg-red-700',
  },
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  severity = 'warning',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmDialogProps) {
  const [isConfirming, setIsConfirming] = React.useState(false)
  const config = severityConfig[severity]
  const Icon = config.icon
  
  // Handle keyboard events
  React.useEffect(() => {
    if (!open) return
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isConfirming) {
        e.preventDefault()
        handleCancel()
      } else if (e.key === 'Enter' && !isConfirming) {
        e.preventDefault()
        handleConfirm()
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, isConfirming])
  
  const handleConfirm = async () => {
    if (isConfirming) return
    
    setIsConfirming(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (error) {
      console.error('Confirmation error:', error)
    } finally {
      setIsConfirming(false)
    }
  }
  
  const handleCancel = () => {
    if (isConfirming) return
    
    onCancel?.()
    onOpenChange(false)
  }
  
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
            onClick={handleCancel}
          />
          
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ 
              type: 'spring',
              damping: 20,
              stiffness: 300
            }}
            className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-md translate-x-[-50%] translate-y-[-50%] gap-4 p-6"
          >
            <div className={cn(
              "relative rounded-lg border bg-black p-6 shadow-2xl",
              config.borderColor
            )}>
              {/* Close button */}
              <button
                onClick={handleCancel}
                disabled={isConfirming}
                className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
              >
                <X className="h-4 w-4 text-zinc-400" />
                <span className="sr-only">Cerrar</span>
              </button>
              
              {/* Icon and content */}
              <div className="flex gap-4">
                <div className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  config.bgColor
                )}>
                  <Icon className={cn("h-5 w-5", config.iconColor)} />
                </div>
                
                <div className="flex-1 space-y-2">
                  <h3 className="text-lg font-semibold text-white">
                    {title}
                  </h3>
                  
                  {description && (
                    <p className="text-sm text-zinc-400">
                      {description}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Actions */}
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={handleCancel}
                  disabled={isConfirming}
                  className="text-zinc-400 hover:text-white"
                >
                  {cancelLabel}
                </Button>
                
                <Button
                  onClick={handleConfirm}
                  disabled={isConfirming || loading}
                  className={cn(
                    "text-white",
                    config.confirmColor
                  )}
                >
                  {isConfirming ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    confirmLabel
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// Hook for easier usage
export function useConfirmDialog() {
  const [dialogState, setDialogState] = React.useState<{
    open: boolean
    props: Partial<ConfirmDialogProps>
  }>({
    open: false,
    props: {},
  })
  
  const confirm = React.useCallback((props: Omit<ConfirmDialogProps, 'open' | 'onOpenChange'>) => {
    return new Promise<boolean>((resolve) => {
      setDialogState({
        open: true,
        props: {
          ...props,
          onConfirm: async () => {
            await props.onConfirm()
            resolve(true)
          },
          onCancel: () => {
            props.onCancel?.()
            resolve(false)
          },
        },
      })
    })
  }, [])
  
  const dialog = React.useMemo(() => (
    <ConfirmDialog
      open={dialogState.open}
      onOpenChange={(open) => setDialogState(prev => ({ ...prev, open }))}
      title=""
      onConfirm={() => {}}
      {...dialogState.props}
    />
  ), [dialogState])
  
  return { confirm, dialog }
}

// Preset confirm dialogs
export const confirmPresets = {
  delete: (name: string): Partial<ConfirmDialogProps> => ({
    title: '¿Eliminar hábito?',
    description: `¿Estás seguro de que querés eliminar "${name}"? Esta acción no se puede deshacer.`,
    severity: 'danger',
    confirmLabel: 'Eliminar',
    cancelLabel: 'Cancelar',
  }),
  
  archive: (name: string): Partial<ConfirmDialogProps> => ({
    title: '¿Archivar hábito?',
    description: `¿Querés archivar "${name}"? Podés restaurarlo más tarde desde los hábitos archivados.`,
    severity: 'warning',
    confirmLabel: 'Archivar',
    cancelLabel: 'Cancelar',
  }),
  
  restore: (name: string): Partial<ConfirmDialogProps> => ({
    title: '¿Restaurar hábito?',
    description: `¿Querés restaurar "${name}" a tus hábitos activos?`,
    severity: 'info',
    confirmLabel: 'Restaurar',
    cancelLabel: 'Cancelar',
  }),
  
  clearData: (): Partial<ConfirmDialogProps> => ({
    title: '¿Borrar todos los datos?',
    description: 'Esta acción eliminará todos tus hábitos y registros. No se puede deshacer.',
    severity: 'danger',
    confirmLabel: 'Borrar todo',
    cancelLabel: 'Cancelar',
  }),
  
  logout: (): Partial<ConfirmDialogProps> => ({
    title: '¿Cerrar sesión?',
    description: 'Los cambios sin guardar se perderán.',
    severity: 'warning',
    confirmLabel: 'Cerrar sesión',
    cancelLabel: 'Cancelar',
  }),
}