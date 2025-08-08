/**
 * Natural Language Parser for Quick Entry
 * Interprets user input to create metrics, habits, or goals
 */

export type ParsedCommandType = 'metric' | 'habit' | 'goal' | 'unknown'

export interface ParsedCommand {
  type: ParsedCommandType
  action?: 'create' | 'update' | 'complete'
  entityName?: string
  value?: number | string | boolean
  unit?: string
  date?: Date
  note?: string
  confidence: number // 0-1 score of parsing confidence
  raw: string // Original input
}

interface PatternMatch {
  pattern: RegExp
  type: ParsedCommandType
  action?: 'create' | 'update' | 'complete'
  extractor: (match: RegExpMatchArray) => Partial<ParsedCommand>
}

export class NaturalLanguageParser {
  private patterns: PatternMatch[] = [
    // Metric patterns - numeric with units
    {
      pattern: /^(?:tracked?\s+)?(\w+(?:\s+\w+)?)\s+(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?|kg|lbs?|km|miles?|dollars?|\$|€|calories?|cal)/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: this.normalizeEntityName(match[1]),
        value: parseFloat(match[2]),
        unit: this.normalizeUnit(match[3]),
      }),
    },
    
    // Metric patterns - "slept X hours"
    {
      pattern: /^(?:i\s+)?slept\s+(\d+(?:\.\d+)?)\s*(hours?|hrs?)?/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'sleep',
        value: parseFloat(match[1]),
        unit: 'hours',
      }),
    },
    
    // Metric patterns - "weight 72.5kg"
    {
      pattern: /^weight:?\s+(\d+(?:\.\d+)?)\s*(kg|lbs?|pounds?)?/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'weight',
        value: parseFloat(match[1]),
        unit: this.normalizeUnit(match[2] || 'kg'),
      }),
    },
    
    // Metric patterns - mood/scale
    {
      pattern: /^mood:?\s+(\d+)(?:\/10)?/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'mood',
        value: parseInt(match[1]),
        unit: 'scale',
      }),
    },
    
    // Metric patterns - "deep work 3h"
    {
      pattern: /^deep\s+work:?\s+(\d+(?:\.\d+)?)\s*(h|hours?|hrs?)?/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'deep work',
        value: parseFloat(match[1]),
        unit: 'hours',
      }),
    },
    
    // Habit patterns - "gym done", "completed running"
    {
      pattern: /^(?:completed?\s+)?(\w+(?:\s+\w+)?)\s+(?:done|completed?|finished?|✓|✅)/i,
      type: 'habit',
      action: 'complete',
      extractor: (match) => ({
        entityName: this.normalizeEntityName(match[1]),
        value: true,
      }),
    },
    
    // Habit patterns - "done gym", "finished meditation"
    {
      pattern: /^(?:done|finished?|completed?)\s+(\w+(?:\s+\w+)?)/i,
      type: 'habit',
      action: 'complete',
      extractor: (match) => ({
        entityName: this.normalizeEntityName(match[1]),
        value: true,
      }),
    },
    
    // Habit patterns - simple "gym", "meditation" (assume completion)
    {
      pattern: /^(gym|running|meditation|reading|studying|workout|exercise)$/i,
      type: 'habit',
      action: 'complete',
      extractor: (match) => ({
        entityName: this.normalizeEntityName(match[1]),
        value: true,
      }),
    },
    
    // Goal patterns - "goal: X by Y"
    {
      pattern: /^goal:?\s+(.+?)\s+by\s+(.+)/i,
      type: 'goal',
      action: 'create',
      extractor: (match) => ({
        entityName: match[1].trim(),
        note: match[2].trim(),
      }),
    },
    
    // Income/money patterns
    {
      pattern: /^(?:earned?|made|income:?)\s+\$?(\d+(?:\.\d+)?)/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'income',
        value: parseFloat(match[1]),
        unit: '$',
      }),
    },
    
    // Spanish patterns
    {
      pattern: /^dormí\s+(\d+(?:\.\d+)?)\s*(horas?)?/i,
      type: 'metric',
      action: 'update',
      extractor: (match) => ({
        entityName: 'sueño',
        value: parseFloat(match[1]),
        unit: 'horas',
      }),
    },
    
    {
      pattern: /^gimnasio\s+(?:hecho|listo|✓)/i,
      type: 'habit',
      action: 'complete',
      extractor: () => ({
        entityName: 'gimnasio',
        value: true,
      }),
    },
  ]
  
  private unitMap: Record<string, string> = {
    'h': 'hours',
    'hr': 'hours',
    'hrs': 'hours',
    'hour': 'hours',
    'hours': 'hours',
    'min': 'minutes',
    'mins': 'minutes',
    'minute': 'minutes',
    'minutes': 'minutes',
    'kg': 'kg',
    'kilogram': 'kg',
    'kilograms': 'kg',
    'lb': 'lbs',
    'lbs': 'lbs',
    'pound': 'lbs',
    'pounds': 'lbs',
    'km': 'km',
    'kilometer': 'km',
    'kilometers': 'km',
    'mile': 'miles',
    'miles': 'miles',
    '$': '$',
    'dollar': '$',
    'dollars': '$',
    '€': '€',
    'euro': '€',
    'euros': '€',
    'cal': 'calories',
    'calorie': 'calories',
    'calories': 'calories',
    // Spanish units
    'hora': 'horas',
    'horas': 'horas',
  }
  
  private entityAliases: Record<string, string> = {
    'sleep': 'sleep quality',
    'slept': 'sleep quality',
    'gym': 'gym',
    'workout': 'gym',
    'exercise': 'gym',
    'run': 'running',
    'ran': 'running',
    'meditate': 'meditation',
    'meditated': 'meditation',
    'read': 'reading',
    'study': 'studying',
    'studied': 'studying',
    'work': 'deep work',
    'worked': 'deep work',
    // Spanish aliases
    'sueño': 'calidad de sueño',
    'dormí': 'calidad de sueño',
    'gimnasio': 'gimnasio',
    'corrí': 'correr',
    'correr': 'correr',
    'meditar': 'meditación',
    'meditación': 'meditación',
    'leer': 'lectura',
    'estudiar': 'estudio',
  }
  
  /**
   * Parse natural language input into a structured command
   */
  parse(input: string): ParsedCommand {
    const trimmedInput = input.trim()
    
    // Try each pattern
    for (const { pattern, type, action, extractor } of this.patterns) {
      const match = trimmedInput.match(pattern)
      if (match) {
        const extracted = extractor(match)
        return {
          type,
          action,
          ...extracted,
          confidence: 0.9, // High confidence for pattern match
          raw: input,
        }
      }
    }
    
    // Fallback: Try to guess based on keywords
    const fallback = this.fallbackParse(trimmedInput)
    if (fallback) {
      return {
        ...fallback,
        confidence: 0.5, // Lower confidence for fallback
        raw: input,
      }
    }
    
    // Could not parse
    return {
      type: 'unknown',
      confidence: 0,
      raw: input,
    }
  }
  
  /**
   * Batch parse multiple commands (one per line)
   */
  parseBatch(input: string): ParsedCommand[] {
    return input
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => this.parse(line))
  }
  
  /**
   * Suggest completions based on partial input
   */
  suggest(partial: string, context: { 
    recentMetrics?: string[],
    recentHabits?: string[],
    activeGoals?: string[]
  } = {}): string[] {
    const suggestions: string[] = []
    const lower = partial.toLowerCase()
    
    // Suggest based on recent items
    if (context.recentMetrics) {
      context.recentMetrics.forEach(metric => {
        if (metric.toLowerCase().startsWith(lower)) {
          suggestions.push(`${metric} `)
        }
      })
    }
    
    if (context.recentHabits) {
      context.recentHabits.forEach(habit => {
        if (habit.toLowerCase().startsWith(lower)) {
          suggestions.push(`${habit} done`)
        }
      })
    }
    
    // Common suggestions
    const commonStarters = [
      'slept ',
      'weight ',
      'mood ',
      'deep work ',
      'gym done',
      'running done',
      'meditation done',
      'earned $',
    ]
    
    commonStarters.forEach(starter => {
      if (starter.startsWith(lower)) {
        suggestions.push(starter)
      }
    })
    
    return suggestions.slice(0, 5) // Return top 5 suggestions
  }
  
  /**
   * Normalize entity names for consistency
   */
  private normalizeEntityName(name: string): string {
    const lower = name.toLowerCase().trim()
    return this.entityAliases[lower] || lower
  }
  
  /**
   * Normalize units for consistency
   */
  private normalizeUnit(unit: string | undefined): string | undefined {
    if (!unit) return undefined
    const lower = unit.toLowerCase().trim()
    return this.unitMap[lower] || lower
  }
  
  /**
   * Fallback parsing when no pattern matches
   */
  private fallbackParse(input: string): Partial<ParsedCommand> | null {
    const words = input.toLowerCase().split(/\s+/)
    
    // Check for numeric values
    const numericMatch = input.match(/\d+(?:\.\d+)?/)
    const hasNumber = numericMatch !== null
    
    // Check for action keywords
    const hasCompleteKeyword = /done|complete|finished|✓|✅|hecho|listo/i.test(input)
    const hasCreateKeyword = /new|create|add|nuevo|crear|agregar/i.test(input)
    
    // Guess type based on content
    if (hasNumber && !hasCompleteKeyword) {
      // Likely a metric entry
      return {
        type: 'metric',
        action: 'update',
        value: parseFloat(numericMatch![0]),
        entityName: words.filter(w => !w.match(/\d/)).join(' '),
      }
    }
    
    if (hasCompleteKeyword || words.length <= 2) {
      // Likely a habit completion
      return {
        type: 'habit',
        action: 'complete',
        entityName: words.filter(w => 
          !w.match(/done|complete|finished|✓|✅|hecho|listo/)
        ).join(' '),
        value: true,
      }
    }
    
    if (hasCreateKeyword) {
      // Creating something new
      const isGoal = /goal|target|objetivo|meta/i.test(input)
      return {
        type: isGoal ? 'goal' : 'habit',
        action: 'create',
        entityName: words.filter(w => 
          !w.match(/new|create|add|goal|target|nuevo|crear|agregar|objetivo|meta/)
        ).join(' '),
      }
    }
    
    return null
  }
  
  /**
   * Get examples of valid commands
   */
  getExamples(): { command: string; description: string }[] {
    return [
      { command: 'slept 7 hours', description: 'Track 7 hours of sleep' },
      { command: 'weight 72.5kg', description: 'Log weight of 72.5 kg' },
      { command: 'mood 8', description: 'Rate mood as 8/10' },
      { command: 'deep work 3h', description: 'Log 3 hours of deep work' },
      { command: 'gym done', description: 'Mark gym habit as completed' },
      { command: 'running', description: 'Mark running as completed' },
      { command: 'earned $500', description: 'Track $500 income' },
      { command: 'dormí 8 horas', description: 'Registrar 8 horas de sueño' },
      { command: 'gimnasio hecho', description: 'Marcar gimnasio como completado' },
    ]
  }
}

// Export singleton instance
export const naturalLanguageParser = new NaturalLanguageParser()