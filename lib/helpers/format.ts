/**
 * Format helpers for displaying values in the UI
 */

/**
 * Format minutes to a human-readable duration string
 * @param minutes - Total minutes
 * @returns Formatted string like "2h 30m" or "45m"
 */
export function formatDuration(minutes: number): string {
  if (!minutes || minutes === 0) return '0m'
  
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

/**
 * Parse a duration string to minutes
 * Accepts formats like: "1:30", "1.5", "90", "1h 30m"
 * @param input - Duration string
 * @returns Total minutes
 */
export function parseDuration(input: string): number {
  if (!input) return 0
  
  // Remove all spaces
  const cleaned = input.replace(/\s/g, '')
  
  // Format: HH:MM or H:MM
  if (cleaned.includes(':')) {
    const [hoursStr, minutesStr] = cleaned.split(':')
    const hours = parseInt(hoursStr) || 0
    const minutes = parseInt(minutesStr) || 0
    return hours * 60 + Math.min(minutes, 59)
  }
  
  // Format: Xh Ym or XhYm
  if (cleaned.match(/\d+h|\d+m/)) {
    let totalMinutes = 0
    const hoursMatch = cleaned.match(/(\d+)h/)
    const minutesMatch = cleaned.match(/(\d+)m/)
    
    if (hoursMatch) totalMinutes += parseInt(hoursMatch[1]) * 60
    if (minutesMatch) totalMinutes += parseInt(minutesMatch[1])
    
    return totalMinutes
  }
  
  // Format: Just a number
  const num = parseFloat(cleaned) || 0
  
  // If greater than 24, assume it's already in minutes
  if (num > 24) {
    return Math.round(num)
  }
  
  // Otherwise assume it's hours (can be decimal like 1.5 for 1h 30m)
  return Math.round(num * 60)
}

/**
 * Format a scale value with optional labels
 * @param value - The numeric value
 * @param config - Scale configuration with min, max, and optional labels
 * @returns Formatted string
 */
export function formatScale(
  value: number,
  config?: { min?: number; max?: number; labels?: string[] }
): string {
  if (!config) return value.toString()
  
  const { min = 1, max = 5, labels } = config
  
  // If custom labels are provided, use them
  if (labels && labels[value - min]) {
    return labels[value - min]
  }
  
  // Otherwise show as fraction
  return `${value}/${max}`
}

/**
 * Format a boolean value
 * @param value - 0 or 1
 * @param config - Optional configuration with custom labels
 * @returns Formatted string
 */
export function formatBoolean(
  value: number,
  config?: { trueLabel?: string; falseLabel?: string }
): string {
  const { trueLabel = 'Sí', falseLabel = 'No' } = config || {}
  return value === 1 ? trueLabel : falseLabel
}

/**
 * Format a numeric value with optional unit
 * @param value - The numeric value
 * @param unit - Optional unit string
 * @param precision - Number of decimal places
 * @returns Formatted string
 */
export function formatNumeric(
  value: number,
  unit?: string,
  precision: number = 1
): string {
  const formatted = precision === 0 
    ? Math.round(value).toString()
    : value.toFixed(precision).replace(/\.?0+$/, '')
  
  return unit ? `${formatted} ${unit}` : formatted
}