'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NumericInputProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  goal?: number
  disabled?: boolean
  className?: string
}

export function NumericInput({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  unit = '',
  goal,
  disabled = false,
  className,
}: NumericInputProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [inputValue, setInputValue] = useState(value.toString())
  const [isHolding, setIsHolding] = useState<'increment' | 'decrement' | null>(null)
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setInputValue(value.toString())
  }, [value])

  const handleIncrement = () => {
    const newValue = Math.min(max, value + step)
    onChange(newValue)
  }

  const handleDecrement = () => {
    const newValue = Math.max(min, value - step)
    onChange(newValue)
  }

  const startHolding = (action: 'increment' | 'decrement') => {
    if (disabled) return
    setIsHolding(action)
    
    // Immediate first action
    if (action === 'increment') handleIncrement()
    else handleDecrement()

    // Start repeating after 300ms
    setTimeout(() => {
      if (isHolding === action) {
        holdIntervalRef.current = setInterval(() => {
          if (action === 'increment') handleIncrement()
          else handleDecrement()
        }, 50) // Fast repeat
      }
    }, 300)
  }

  const stopHolding = () => {
    setIsHolding(null)
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current)
    }
  }

  const handleInputSubmit = () => {
    const num = parseFloat(inputValue)
    if (!isNaN(num)) {
      const clampedValue = Math.max(min, Math.min(max, num))
      onChange(clampedValue)
      setInputValue(clampedValue.toString())
    } else {
      setInputValue(value.toString())
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleInputSubmit()
    } else if (e.key === 'Escape') {
      setInputValue(value.toString())
      setIsEditing(false)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      handleIncrement()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      handleDecrement()
    }
  }

  const percentageComplete = goal ? Math.min(100, (value / goal) * 100) : 0

  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center gap-2">
        {/* Decrement button */}
        <motion.button
          onMouseDown={() => startHolding('decrement')}
          onMouseUp={stopHolding}
          onMouseLeave={stopHolding}
          onTouchStart={() => startHolding('decrement')}
          onTouchEnd={stopHolding}
          disabled={disabled || value <= min}
          className={cn(
            'p-2 rounded-md transition-all touch-manipulation',
            'hover:bg-zinc-800 active:bg-zinc-700',
            disabled || value <= min ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Minus className="h-4 w-4" />
        </motion.button>

        {/* Value display/input */}
        <div className="relative">
          {isEditing ? (
            <input
              ref={inputRef}
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onBlur={handleInputSubmit}
              onKeyDown={handleKeyDown}
              className="w-20 px-2 py-1 text-center bg-zinc-800 rounded-md border border-zinc-700 focus:border-zinc-500 focus:outline-none"
              autoFocus
              min={min}
              max={max}
              step={step}
            />
          ) : (
            <motion.button
              onClick={() => !disabled && setIsEditing(true)}
              disabled={disabled}
              className={cn(
                'min-w-[80px] px-3 py-1 rounded-md transition-all',
                'hover:bg-zinc-800',
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className={cn(
                'text-sm font-medium',
                value > 0 ? 'text-white' : 'text-zinc-500'
              )}>
                {value}
              </span>
              {unit && (
                <span className="ml-1 text-xs text-zinc-500">{unit}</span>
              )}
            </motion.button>
          )}
        </div>

        {/* Increment button */}
        <motion.button
          onMouseDown={() => startHolding('increment')}
          onMouseUp={stopHolding}
          onMouseLeave={stopHolding}
          onTouchStart={() => startHolding('increment')}
          onTouchEnd={stopHolding}
          disabled={disabled || value >= max}
          className={cn(
            'p-2 rounded-md transition-all touch-manipulation',
            'hover:bg-zinc-800 active:bg-zinc-700',
            disabled || value >= max ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="h-4 w-4" />
        </motion.button>
      </div>

      {/* Goal progress */}
      {goal && goal > 0 && (
        <div className="mt-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-zinc-500">Progreso</span>
            <span className={cn(
              'text-xs font-medium',
              percentageComplete >= 100 ? 'text-green-500' : 'text-zinc-400'
            )}>
              {percentageComplete.toFixed(0)}%
            </span>
          </div>
          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className={cn(
                'h-full',
                percentageComplete >= 100 ? 'bg-green-500' : 'bg-zinc-600'
              )}
              initial={{ width: 0 }}
              animate={{ width: `${percentageComplete}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          </div>
        </div>
      )}

      {/* Visual feedback for holding */}
      <AnimatePresence>
        {isHolding && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={cn(
              'absolute -top-8 left-1/2 -translate-x-1/2',
              'px-2 py-1 rounded bg-zinc-800 text-xs text-white'
            )}
          >
            {isHolding === 'increment' ? '+' : '-'}{step}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}