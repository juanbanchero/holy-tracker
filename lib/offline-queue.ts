/**
 * Offline queue system for Holy Tracker
 * Queues failed operations and retries them when back online
 */

import { createClient } from '@/lib/supabase/client'
import { NetworkError, logError, ERROR_MESSAGES } from '@/lib/error-handler'

// Queue operation types
export type QueueOperationType = 'create' | 'update' | 'delete' | 'archive' | 'complete'

// Queue item interface
export interface QueueItem {
  id: string
  type: QueueOperationType
  table: string
  payload: any
  timestamp: number
  retryCount: number
  maxRetries: number
  userId?: string
}

// Queue storage key
const QUEUE_STORAGE_KEY = 'holy-tracker-offline-queue'
const MAX_QUEUE_SIZE = 100
const DEFAULT_MAX_RETRIES = 3

// Event emitter for queue status
class QueueEventEmitter extends EventTarget {
  emit(event: string, detail?: any) {
    this.dispatchEvent(new CustomEvent(event, { detail }))
  }
}

export const queueEvents = new QueueEventEmitter()

// Queue manager class
class OfflineQueueManager {
  private queue: QueueItem[] = []
  private isOnline: boolean = true
  private isSyncing: boolean = false
  private syncInterval: NodeJS.Timeout | null = null
  private supabase = createClient()
  
  constructor() {
    this.loadQueue()
    this.setupNetworkListeners()
    this.startSyncInterval()
  }
  
  // Load queue from localStorage
  private loadQueue(): void {
    try {
      const stored = localStorage.getItem(QUEUE_STORAGE_KEY)
      if (stored) {
        this.queue = JSON.parse(stored)
        console.log(`📦 Loaded ${this.queue.length} queued operations`)
      }
    } catch (error) {
      logError(error, { context: 'Loading offline queue' })
      this.queue = []
    }
  }
  
  // Save queue to localStorage
  private saveQueue(): void {
    try {
      // Limit queue size to prevent localStorage overflow
      if (this.queue.length > MAX_QUEUE_SIZE) {
        this.queue = this.queue.slice(-MAX_QUEUE_SIZE)
      }
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue))
    } catch (error) {
      logError(error, { context: 'Saving offline queue' })
    }
  }
  
  // Setup network status listeners
  private setupNetworkListeners(): void {
    // Check initial status
    this.isOnline = navigator.onLine
    
    // Listen for online/offline events
    window.addEventListener('online', () => this.handleOnline())
    window.addEventListener('offline', () => this.handleOffline())
    
    // Also check periodically (for cases where events don't fire)
    setInterval(() => {
      const wasOnline = this.isOnline
      this.isOnline = navigator.onLine
      
      if (!wasOnline && this.isOnline) {
        this.handleOnline()
      } else if (wasOnline && !this.isOnline) {
        this.handleOffline()
      }
    }, 5000)
  }
  
  // Handle going online
  private async handleOnline(): Promise<void> {
    console.log('🌐 Back online, syncing queue...')
    this.isOnline = true
    queueEvents.emit('online')
    
    // Emit event for components to show toast
    queueEvents.emit('status-change', { 
      type: 'online',
      message: ERROR_MESSAGES.CONNECTION_RESTORED 
    })
    
    // Start syncing
    await this.processQueue()
  }
  
  // Handle going offline
  private handleOffline(): void {
    console.log('📵 Gone offline, queuing operations...')
    this.isOnline = false
    queueEvents.emit('offline')
    
    // Emit event for components to show toast
    queueEvents.emit('status-change', { 
      type: 'offline',
      message: ERROR_MESSAGES.OFFLINE 
    })
  }
  
  // Start periodic sync interval
  private startSyncInterval(): void {
    // Try to sync every 30 seconds when online
    this.syncInterval = setInterval(() => {
      if (this.isOnline && this.queue.length > 0 && !this.isSyncing) {
        this.processQueue()
      }
    }, 30000)
  }
  
  // Stop sync interval
  public stopSyncInterval(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }
  
  // Add operation to queue
  public async addToQueue(
    type: QueueOperationType,
    table: string,
    payload: any,
    userId?: string
  ): Promise<void> {
    const item: QueueItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      table,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: DEFAULT_MAX_RETRIES,
      userId,
    }
    
    this.queue.push(item)
    this.saveQueue()
    
    console.log(`📥 Added to offline queue: ${type} ${table}`, payload)
    queueEvents.emit('queued', item)
    
    // Try to process immediately if online
    if (this.isOnline) {
      await this.processQueue()
    }
  }
  
  // Process queued operations
  public async processQueue(): Promise<void> {
    if (this.isSyncing || this.queue.length === 0 || !this.isOnline) {
      return
    }
    
    this.isSyncing = true
    queueEvents.emit('sync-start', { count: this.queue.length })
    
    const processed: string[] = []
    const failed: QueueItem[] = []
    
    for (const item of this.queue) {
      try {
        await this.processItem(item)
        processed.push(item.id)
        console.log(`✅ Processed queued operation: ${item.type} ${item.table}`)
      } catch (err) {
        logError(err, { context: 'Processing queued item', item })
        
        item.retryCount++
        if (item.retryCount < item.maxRetries) {
          failed.push(item)
        } else {
          console.error(`❌ Max retries reached for queued operation:`, item)
        }
      }
    }
    
    // Update queue
    this.queue = failed
    this.saveQueue()
    
    // Emit events for components to show toasts
    if (processed.length > 0) {
      queueEvents.emit('sync-success', { 
        processed: processed.length,
        message: `${processed.length} operaciones completadas`
      })
    }
    
    if (failed.length > 0) {
      queueEvents.emit('sync-error', { 
        failed: failed.length,
        message: `${failed.length} operaciones fallaron`
      })
    }
    
    this.isSyncing = false
    queueEvents.emit('sync-end', { processed: processed.length, failed: failed.length })
  }
  
  // Process a single queue item
  private async processItem(item: QueueItem): Promise<void> {
    const { type, table, payload, userId } = item
    
    // Ensure user is authenticated if userId is required
    if (userId) {
      const { data: { user } } = await this.supabase.auth.getUser()
      if (!user || user.id !== userId) {
        throw new Error('User mismatch or not authenticated')
      }
    }
    
    switch (type) {
      case 'create':
        await this.supabase.from(table).insert(payload).throwOnError()
        break
        
      case 'update':
        const { id: updateId, ...updateData } = payload
        await this.supabase.from(table).update(updateData).eq('id', updateId).throwOnError()
        break
        
      case 'delete':
        await this.supabase.from(table).delete().eq('id', payload.id).throwOnError()
        break
        
      case 'archive':
        await this.supabase.from(table).update({ is_archived: payload.isArchived }).eq('id', payload.id).throwOnError()
        break
        
      case 'complete':
        // Handle habit completion
        const { habitId, date, ...completionData } = payload
        
        // Check if completion exists
        const { data: existing } = await this.supabase
          .from('habit_completions')
          .select('id')
          .eq('habit_id', habitId)
          .eq('date', date)
          .single()
        
        if (existing) {
          await this.supabase
            .from('habit_completions')
            .update(completionData)
            .eq('id', existing.id)
            .throwOnError()
        } else {
          await this.supabase
            .from('habit_completions')
            .insert({ habit_id: habitId, date, ...completionData })
            .throwOnError()
        }
        break
        
      default:
        throw new Error(`Unknown queue operation type: ${type}`)
    }
  }
  
  // Get queue status
  public getStatus(): {
    isOnline: boolean
    isSyncing: boolean
    queueLength: number
    oldestItem: number | null
  } {
    return {
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
      queueLength: this.queue.length,
      oldestItem: this.queue.length > 0 ? this.queue[0].timestamp : null,
    }
  }
  
  // Clear queue (use with caution)
  public clearQueue(): void {
    this.queue = []
    this.saveQueue()
    queueEvents.emit('queue-cleared')
  }
  
  // Get queue items
  public getQueueItems(): QueueItem[] {
    return [...this.queue]
  }
  
  // Check if online
  public checkOnline(): boolean {
    return this.isOnline
  }
}

// Singleton instance
let queueManager: OfflineQueueManager | null = null

// Initialize queue manager (only on client)
export function initializeQueueManager(): void {
  if (typeof window !== 'undefined' && !queueManager) {
    queueManager = new OfflineQueueManager()
    console.log('Offline queue manager initialized')
  }
}

// Get queue manager instance
export function getQueueManager(): OfflineQueueManager | null {
  if (typeof window === 'undefined') {
    // Return null on server-side
    return null
  }
  
  // Initialize if not already done
  if (!queueManager) {
    initializeQueueManager()
  }
  
  return queueManager
}

// Queue operation helper functions
export async function queueOperation(
  type: QueueOperationType,
  table: string,
  payload: any,
  userId?: string
): Promise<void> {
  const manager = getQueueManager()
  
  // If manager is not available (SSR), skip queuing
  if (!manager) {
    throw new NetworkError('Offline queue not available')
  }
  
  if (!manager.checkOnline()) {
    // Add to queue if offline
    await manager.addToQueue(type, table, payload, userId)
    throw new NetworkError('Operation queued for when you\'re back online')
  }
  
  // If online, operation should proceed normally
  // This function is called as a fallback when the main operation fails
}

// React hook for queue status
export function useOfflineQueue() {
  const [status, setStatus] = React.useState(() => {
    const manager = getQueueManager()
    return manager ? manager.getStatus() : {
      isOnline: true,
      isSyncing: false,
      queueLength: 0,
      oldestItem: null
    }
  })
  
  React.useEffect(() => {
    const manager = getQueueManager()
    
    // If no manager (SSR), return early
    if (!manager) {
      return
    }
    
    const updateStatus = () => {
      setStatus(manager.getStatus())
    }
    
    // Listen for queue events
    queueEvents.addEventListener('online', updateStatus)
    queueEvents.addEventListener('offline', updateStatus)
    queueEvents.addEventListener('queued', updateStatus)
    queueEvents.addEventListener('sync-start', updateStatus)
    queueEvents.addEventListener('sync-end', updateStatus)
    queueEvents.addEventListener('queue-cleared', updateStatus)
    
    // Check status periodically
    const interval = setInterval(updateStatus, 5000)
    
    return () => {
      queueEvents.removeEventListener('online', updateStatus)
      queueEvents.removeEventListener('offline', updateStatus)
      queueEvents.removeEventListener('queued', updateStatus)
      queueEvents.removeEventListener('sync-start', updateStatus)
      queueEvents.removeEventListener('sync-end', updateStatus)
      queueEvents.removeEventListener('queue-cleared', updateStatus)
      clearInterval(interval)
    }
  }, [])
  
  const syncNow = React.useCallback(async () => {
    const manager = getQueueManager()
    if (manager) {
      await manager.processQueue()
    }
  }, [])
  
  const clearQueue = React.useCallback(() => {
    const manager = getQueueManager()
    if (manager) {
      manager.clearQueue()
    }
  }, [])
  
  return {
    ...status,
    syncNow,
    clearQueue,
  }
}

// Export React for the hook
import * as React from 'react'