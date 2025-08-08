/**
 * Comprehensive error handling system for Holy Tracker
 * Provides custom error types, retry logic, and user-friendly messages in Spanish
 */

// Custom error types
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public userMessage: string,
    public retryable: boolean = false,
    public metadata?: Record<string, any>
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public fields?: Record<string, string>
  ) {
    super(
      message,
      'VALIDATION_ERROR',
      'Por favor, verificá los datos ingresados',
      false,
      { fields }
    )
    this.name = 'ValidationError'
  }
}

export class NetworkError extends AppError {
  constructor(message: string = 'Network error') {
    super(
      message,
      'NETWORK_ERROR',
      'Sin conexión. Los cambios se guardarán cuando vuelvas a estar online',
      true
    )
    this.name = 'NetworkError'
  }
}

export class AuthError extends AppError {
  constructor(message: string = 'Authentication error') {
    super(
      message,
      'AUTH_ERROR',
      'Sesión expirada. Por favor, volvé a iniciar sesión',
      false
    )
    this.name = 'AuthError'
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database error', retryable: boolean = true) {
    super(
      message,
      'DATABASE_ERROR',
      'Error al guardar. Intentando nuevamente...',
      retryable
    )
    this.name = 'DatabaseError'
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded',
      'RATE_LIMIT',
      'Demasiadas solicitudes. Por favor, esperá un momento',
      true,
      { retryAfter }
    )
    this.name = 'RateLimitError'
  }
}

// Error messages in Spanish
export const ERROR_MESSAGES = {
  // Network errors
  OFFLINE: 'Sin conexión a internet',
  CONNECTION_LOST: 'Se perdió la conexión',
  CONNECTION_RESTORED: 'Conexión restaurada',
  SYNCING: 'Sincronizando cambios...',
  
  // Validation errors
  REQUIRED_FIELD: 'Este campo es requerido',
  INVALID_FORMAT: 'Formato inválido',
  TOO_LONG: 'El texto es demasiado largo',
  TOO_SHORT: 'El texto es demasiado corto',
  INVALID_NUMBER: 'Debe ser un número válido',
  NUMBER_TOO_SMALL: 'El número es muy pequeño',
  NUMBER_TOO_LARGE: 'El número es muy grande',
  
  // CRUD operations
  CREATE_SUCCESS: 'Creado correctamente',
  UPDATE_SUCCESS: 'Cambios guardados',
  DELETE_SUCCESS: 'Eliminado correctamente',
  ARCHIVE_SUCCESS: 'Archivado correctamente',
  RESTORE_SUCCESS: 'Restaurado correctamente',
  
  // Generic errors
  SOMETHING_WENT_WRONG: 'Algo salió mal. Por favor, intentá de nuevo',
  TRY_AGAIN: 'Intentar nuevamente',
  UNDO: 'Deshacer',
  
  // Specific to habits
  HABIT_NAME_REQUIRED: 'El nombre del hábito es requerido',
  HABIT_NAME_TOO_LONG: 'El nombre es muy largo (máximo 100 caracteres)',
  INVALID_HABIT_TYPE: 'Tipo de hábito inválido',
  INVALID_GOAL: 'El objetivo debe ser un número positivo',
  INVALID_SCALE_RANGE: 'El rango de la escala es inválido',
  TOO_FEW_EMOJIS: 'Necesitás al menos 2 emojis',
  TOO_MANY_EMOJIS: 'Máximo 10 emojis permitidos',
  INVALID_MAX_COMPLETIONS: 'El máximo de completados debe ser entre 1 y 20',
} as const

// Retry configuration
export interface RetryConfig {
  maxRetries: number
  initialDelay: number
  maxDelay: number
  backoffFactor: number
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
}

// Retry with exponential backoff
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {},
  onRetry?: (attempt: number, delay: number) => void
): Promise<T> {
  const { maxRetries, initialDelay, maxDelay, backoffFactor } = {
    ...DEFAULT_RETRY_CONFIG,
    ...config,
  }
  
  let lastError: Error | undefined
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      // Don't retry if not retryable
      if (error instanceof AppError && !error.retryable) {
        throw error
      }
      
      // Don't retry validation or auth errors
      if (error instanceof ValidationError || error instanceof AuthError) {
        throw error
      }
      
      // Check if we should retry
      if (attempt < maxRetries) {
        const delay = Math.min(
          initialDelay * Math.pow(backoffFactor, attempt),
          maxDelay
        )
        
        if (onRetry) {
          onRetry(attempt + 1, delay)
        }
        
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  
  throw lastError
}

// Error handler that converts different error types to AppError
export function normalizeError(error: unknown): AppError {
  // Already an AppError
  if (error instanceof AppError) {
    return error
  }
  
  // Supabase errors
  if (error && typeof error === 'object' && 'code' in error) {
    const supabaseError = error as any
    
    // Auth errors
    if (supabaseError.code === 'PGRST301' || supabaseError.message?.includes('JWT')) {
      return new AuthError(supabaseError.message)
    }
    
    // Network errors
    if (supabaseError.message?.includes('fetch') || supabaseError.message?.includes('network')) {
      return new NetworkError(supabaseError.message)
    }
    
    // Rate limit
    if (supabaseError.code === '429' || supabaseError.message?.includes('rate limit')) {
      return new RateLimitError()
    }
    
    // Database errors
    if (supabaseError.code?.startsWith('23') || supabaseError.code?.startsWith('PG')) {
      return new DatabaseError(supabaseError.message)
    }
  }
  
  // Network errors from fetch
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return new NetworkError(error.message)
  }
  
  // Generic error
  const message = error instanceof Error ? error.message : 'Unknown error'
  return new AppError(
    message,
    'UNKNOWN_ERROR',
    ERROR_MESSAGES.SOMETHING_WENT_WRONG,
    true
  )
}

// Error logger for debugging
export function logError(error: unknown, context?: Record<string, any>): void {
  const normalizedError = normalizeError(error)
  
  // In development, log everything
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔴 ${normalizedError.name}`)
    console.error('Message:', normalizedError.message)
    console.error('Code:', normalizedError.code)
    console.error('User Message:', normalizedError.userMessage)
    console.error('Retryable:', normalizedError.retryable)
    if (normalizedError.metadata) {
      console.error('Metadata:', normalizedError.metadata)
    }
    if (context) {
      console.error('Context:', context)
    }
    console.trace()
    console.groupEnd()
  } else {
    // In production, send to error tracking service
    // You could integrate Sentry, LogRocket, etc. here
    console.error(`Error: ${normalizedError.code}`, normalizedError.message)
  }
}

// Prepare error for toast display
export function prepareErrorForToast(
  error: unknown,
  context?: Record<string, any>,
  customMessage?: string
): {
  type: 'error' | 'warning' | 'info'
  title: string
  description: string
  action?: { label: string; onClick: () => void }
} {
  const normalizedError = normalizeError(error)
  logError(normalizedError, context)
  
  // Prepare toast based on error type
  if (normalizedError instanceof NetworkError) {
    return {
      type: 'warning',
      title: ERROR_MESSAGES.OFFLINE,
      description: normalizedError.userMessage
    }
  } else if (normalizedError instanceof AuthError) {
    return {
      type: 'error',
      title: 'Sesión expirada',
      description: normalizedError.userMessage,
      action: {
        label: 'Iniciar sesión',
        onClick: () => window.location.href = '/login'
      }
    }
  } else if (normalizedError instanceof ValidationError) {
    return {
      type: 'error',
      title: 'Datos inválidos',
      description: customMessage || normalizedError.userMessage
    }
  } else if (normalizedError instanceof RateLimitError) {
    return {
      type: 'warning',
      title: 'Límite alcanzado',
      description: normalizedError.userMessage
    }
  } else {
    return {
      type: 'error',
      title: 'Error',
      description: customMessage || normalizedError.userMessage,
      action: normalizedError.retryable ? {
        label: ERROR_MESSAGES.TRY_AGAIN,
        onClick: () => window.location.reload()
      } : undefined
    }
  }
}

// Handle errors with user feedback (for use in components with access to useToast)
export function handleErrorWithToast(
  error: unknown,
  context?: Record<string, any>,
  customMessage?: string
): void {
  // Just log the error - the component should handle the toast
  const normalizedError = normalizeError(error)
  logError(normalizedError, context)
}

// Check if an error is retryable
export function isRetryableError(error: unknown): boolean {
  const normalizedError = normalizeError(error)
  return normalizedError.retryable
}

// Extract field errors from validation error
export function getFieldErrors(error: unknown): Record<string, string> | null {
  if (error instanceof ValidationError && error.metadata?.fields) {
    return error.metadata.fields
  }
  return null
}