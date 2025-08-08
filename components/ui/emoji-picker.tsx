'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Smile } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmojiPickerProps {
  value?: string
  onChange: (emoji: string) => void
  options?: string[]
  disabled?: boolean
  className?: string
}

const defaultEmojis = [
  '😢', '😞', '😐', '🙂', '😊', '😄', '🤩',
  '😴', '😫', '😤', '😌', '💪', '🔥', '⭐'
]

const moodCategories = {
  negative: ['😢', '😞', '😔', '😫', '😤', '😡', '🤬'],
  neutral: ['😐', '😑', '🤔', '😶', '🫤', '😒', '😮'],
  positive: ['🙂', '😊', '😄', '😁', '🤩', '😍', '🥳'],
  energy: ['😴', '🥱', '😌', '😎', '💪', '🔥', '⚡'],
  achievement: ['⭐', '🏆', '🎯', '💯', '✨', '🚀', '👑'],
}

export function EmojiPicker({
  value,
  onChange,
  options = defaultEmojis,
  disabled = false,
  className,
}: EmojiPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [recentEmojis, setRecentEmojis] = useState<string[]>([])
  const [hoveredEmoji, setHoveredEmoji] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load recent emojis from localStorage
    const stored = localStorage.getItem('recent-emojis')
    if (stored) {
      setRecentEmojis(JSON.parse(stored))
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleEmojiSelect = (emoji: string) => {
    onChange(emoji)
    setIsOpen(false)

    // Update recent emojis
    const newRecent = [emoji, ...recentEmojis.filter(e => e !== emoji)].slice(0, 5)
    setRecentEmojis(newRecent)
    localStorage.setItem('recent-emojis', JSON.stringify(newRecent))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const allEmojis = Array.from(new Set([...recentEmojis, ...options]))

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Trigger button */}
      <motion.button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'p-2 rounded-lg transition-all min-w-[44px] min-h-[44px]',
          'hover:bg-zinc-800 active:bg-zinc-700',
          value ? 'bg-zinc-800/50' : '',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {value ? (
          <span className="text-xl">{value}</span>
        ) : (
          <Smile className="h-5 w-5 text-zinc-500" />
        )}
      </motion.button>

      {/* Emoji picker popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 left-0 z-50"
            onKeyDown={handleKeyDown}
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl p-3 min-w-[280px]">
              {/* Recent emojis */}
              {recentEmojis.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-zinc-500 mb-2">Recientes</p>
                  <div className="flex gap-1">
                    {recentEmojis.map((emoji) => (
                      <motion.button
                        key={`recent-${emoji}`}
                        onClick={() => handleEmojiSelect(emoji)}
                        className={cn(
                          'p-2 rounded hover:bg-zinc-800 transition-colors',
                          value === emoji ? 'bg-zinc-800 ring-1 ring-zinc-700' : ''
                        )}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onMouseEnter={() => setHoveredEmoji(emoji)}
                        onMouseLeave={() => setHoveredEmoji(null)}
                      >
                        <span className="text-lg">{emoji}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* All emojis grid */}
              <div>
                <p className="text-xs text-zinc-500 mb-2">Estado de ánimo</p>
                <div className="grid grid-cols-7 gap-1">
                  {allEmojis.map((emoji) => (
                    <motion.button
                      key={emoji}
                      onClick={() => handleEmojiSelect(emoji)}
                      className={cn(
                        'p-2 rounded hover:bg-zinc-800 transition-all',
                        value === emoji ? 'bg-zinc-800 ring-1 ring-zinc-700' : '',
                        'min-w-[36px] min-h-[36px]'
                      )}
                      whileHover={{ scale: 1.15, rotate: hoveredEmoji === emoji ? 10 : 0 }}
                      whileTap={{ scale: 0.85 }}
                      onMouseEnter={() => setHoveredEmoji(emoji)}
                      onMouseLeave={() => setHoveredEmoji(null)}
                    >
                      <motion.span 
                        className="text-lg block"
                        animate={{ 
                          rotate: hoveredEmoji === emoji ? [0, -10, 10, -10, 0] : 0,
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        {emoji}
                      </motion.span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Clear button */}
              {value && (
                <motion.button
                  onClick={() => {
                    onChange('')
                    setIsOpen(false)
                  }}
                  className="mt-3 w-full py-1.5 text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Limpiar
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}