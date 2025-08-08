'use client'

import { useState, useCallback } from 'react'
import { Star, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ScaleInputProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  className?: string
  disabled?: boolean
  variant?: 'stars' | 'dots' | 'numbers'
  showLabels?: boolean
}

export function ScaleInput({ 
  value, 
  onChange, 
  min = 1,
  max = 5,
  className,
  disabled,
  variant = 'stars',
  showLabels = true
}: ScaleInputProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null)
  const displayValue = hoveredValue ?? value
  
  const handleClick = useCallback((clickedValue: number) => {
    if (!disabled) {
      onChange(clickedValue)
    }
  }, [onChange, disabled])
  
  const range = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  
  if (variant === 'numbers') {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        {range.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleClick(num)}
            onMouseEnter={() => setHoveredValue(num)}
            onMouseLeave={() => setHoveredValue(null)}
            disabled={disabled}
            className={cn(
              "w-8 h-8 flex items-center justify-center text-sm font-medium",
              "rounded-md transition-all duration-150",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              displayValue >= num
                ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 scale-110"
                : "bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800",
              "hover:scale-110",
              value === num && "ring-2 ring-gray-400 dark:ring-gray-600"
            )}
          >
            {num}
          </button>
        ))}
        {showLabels && (
          <span className="ml-2 text-xs text-gray-500">
            {value}/{max}
          </span>
        )}
      </div>
    )
  }
  
  if (variant === 'dots') {
    return (
      <div className={cn("flex items-center gap-1.5", className)}>
        {range.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleClick(num)}
            onMouseEnter={() => setHoveredValue(num)}
            onMouseLeave={() => setHoveredValue(null)}
            disabled={disabled}
            className={cn(
              "transition-all duration-150",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <Circle 
              className={cn(
                "h-5 w-5 transition-all",
                displayValue >= num
                  ? "fill-gray-900 dark:fill-gray-100 text-gray-900 dark:text-gray-100 scale-110"
                  : "text-gray-300 dark:text-gray-700 hover:text-gray-400 dark:hover:text-gray-600"
              )}
            />
          </button>
        ))}
        {showLabels && (
          <span className="ml-2 text-xs text-gray-500">
            {value}/{max}
          </span>
        )}
      </div>
    )
  }
  
  // Default: stars variant
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {range.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => handleClick(num)}
          onMouseEnter={() => setHoveredValue(num)}
          onMouseLeave={() => setHoveredValue(null)}
          disabled={disabled}
          className={cn(
            "transition-all duration-150",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "hover:scale-110"
          )}
        >
          <Star 
            className={cn(
              "h-5 w-5 transition-all",
              displayValue >= num
                ? "fill-yellow-500 text-yellow-500"
                : "text-gray-300 dark:text-gray-700 hover:text-gray-400 dark:hover:text-gray-600"
            )}
          />
        </button>
      ))}
      {showLabels && (
        <span className="ml-2 text-xs text-gray-500">
          {value}/{max}
        </span>
      )}
    </div>
  )
}

// Compact version for inline editing
export function ScaleInputCompact({ 
  value, 
  onChange,
  min = 1,
  max = 5,
  className,
  disabled
}: ScaleInputProps) {
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => !disabled && onChange(num)}
          disabled={disabled}
          className={cn(
            "w-6 h-6 flex items-center justify-center text-xs rounded",
            "transition-all duration-150",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            value === num
              ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
              : "hover:bg-gray-100 dark:hover:bg-gray-800"
          )}
        >
          {num}
        </button>
      ))}
    </div>
  )
}