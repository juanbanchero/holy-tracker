'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface DurationInputProps {
  value: number // Value in minutes
  onChange: (minutes: number) => void
  placeholder?: string
  className?: string
  autoFocus?: boolean
  disabled?: boolean
}

export function DurationInput({ 
  value, 
  onChange, 
  placeholder = '0:00',
  className,
  autoFocus,
  disabled
}: DurationInputProps) {
  // Convert minutes to hours and minutes
  const hours = Math.floor((value || 0) / 60)
  const minutes = (value || 0) % 60
  
  const [inputValue, setInputValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  
  // Format display value
  useEffect(() => {
    if (!isFocused) {
      if (value > 0) {
        setInputValue(`${hours}:${minutes.toString().padStart(2, '0')}`)
      } else {
        setInputValue('')
      }
    }
  }, [value, hours, minutes, isFocused])
  
  const parseTimeInput = useCallback((input: string): number => {
    // Remove all spaces
    const cleaned = input.replace(/\s/g, '')
    
    // Handle different formats
    // Format: HH:MM or H:MM
    if (cleaned.includes(':')) {
      const [hoursStr, minutesStr] = cleaned.split(':')
      const h = parseInt(hoursStr) || 0
      const m = parseInt(minutesStr) || 0
      return h * 60 + Math.min(m, 59) // Cap minutes at 59
    }
    
    // Format: Just a number (treat as hours if > 24, otherwise flexible)
    const num = parseFloat(cleaned) || 0
    if (num > 24) {
      // Probably minutes
      return Math.round(num)
    } else {
      // Probably hours (can be decimal like 1.5 for 1h 30m)
      return Math.round(num * 60)
    }
  }, [])
  
  const handleBlur = useCallback(() => {
    setIsFocused(false)
    const totalMinutes = parseTimeInput(inputValue)
    onChange(totalMinutes)
  }, [inputValue, onChange, parseTimeInput])
  
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const totalMinutes = parseTimeInput(inputValue)
      onChange(totalMinutes)
      setIsFocused(false)
    }
  }, [inputValue, onChange, parseTimeInput])
  
  return (
    <div className="relative">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className={cn(
          "w-full px-3 py-2 text-sm bg-white dark:bg-gray-950",
          "border border-gray-200 dark:border-gray-800 rounded-md",
          "text-gray-900 dark:text-gray-100",
          "placeholder-gray-400 dark:placeholder-gray-500",
          "focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
      />
      {!isFocused && !inputValue && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
          HH:MM
        </div>
      )}
    </div>
  )
}

// Compact version for inline editing
export function DurationInputCompact({ 
  value, 
  onChange,
  className,
  autoFocus
}: DurationInputProps) {
  const hours = Math.floor((value || 0) / 60)
  const minutes = (value || 0) % 60
  
  const [hoursInput, setHoursInput] = useState(hours.toString())
  const [minutesInput, setMinutesInput] = useState(minutes.toString())
  
  useEffect(() => {
    setHoursInput(hours.toString())
    setMinutesInput(minutes.toString())
  }, [hours, minutes])
  
  const handleChange = useCallback(() => {
    const h = parseInt(hoursInput) || 0
    const m = parseInt(minutesInput) || 0
    onChange(h * 60 + Math.min(m, 59))
  }, [hoursInput, minutesInput, onChange])
  
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <input
        type="number"
        min="0"
        max="23"
        value={hoursInput}
        onChange={(e) => setHoursInput(e.target.value)}
        onBlur={handleChange}
        className="w-12 px-1 py-0.5 text-sm text-center bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
        autoFocus={autoFocus}
      />
      <span className="text-xs text-gray-500">h</span>
      <input
        type="number"
        min="0"
        max="59"
        value={minutesInput}
        onChange={(e) => setMinutesInput(e.target.value)}
        onBlur={handleChange}
        className="w-12 px-1 py-0.5 text-sm text-center bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700"
      />
      <span className="text-xs text-gray-500">m</span>
    </div>
  )
}