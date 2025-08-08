'use client'

import { useCallback } from 'react'
import type { Toast, ToastType } from '@/components/ui/toast'

export function useToast() {
  const toast = useCallback((options: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9)
    const event = new CustomEvent('toast', {
      detail: { ...options, id }
    })
    window.dispatchEvent(event)
    return id
  }, [])

  const success = useCallback((title: string, description?: string) => {
    return toast({
      type: 'success',
      title,
      description,
    })
  }, [toast])

  const error = useCallback((title: string, description?: string, action?: { label: string; onClick: () => void }) => {
    return toast({
      type: 'error',
      title,
      description,
      action,
      duration: 5000, // Errors stay longer
    })
  }, [toast])

  const info = useCallback((title: string, description?: string) => {
    return toast({
      type: 'info',
      title,
      description,
    })
  }, [toast])

  const warning = useCallback((title: string, description?: string) => {
    return toast({
      type: 'warning',
      title,
      description,
      duration: 4000,
    })
  }, [toast])

  return {
    toast,
    success,
    error,
    info,
    warning,
  }
}