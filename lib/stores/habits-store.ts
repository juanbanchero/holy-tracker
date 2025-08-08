import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Habit } from '@/lib/types/entities'

interface HabitsState {
  habits: Habit[]
  selectedHabitId: string | null
  setHabits: (habits: Habit[]) => void
  addHabit: (habit: Habit) => void
  updateHabit: (id: string, habit: Partial<Habit>) => void
  removeHabit: (id: string) => void
  selectHabit: (id: string | null) => void
  getHabitById: (id: string) => Habit | undefined
  getHabitsByCategory: (category: string) => Habit[]
  getTodayHabits: () => Habit[]
  clearHabits: () => void
}

export const useHabitsStore = create<HabitsState>()(
  devtools(
    persist(
      (set, get) => ({
        habits: [],
        selectedHabitId: null,

        setHabits: (habits) => 
          set({ habits }, false, 'setHabits'),

        addHabit: (habit) =>
          set(
            (state) => ({ 
              habits: [...state.habits, habit] 
            }),
            false,
            'addHabit'
          ),

        updateHabit: (id, updatedHabit) =>
          set(
            (state) => ({
              habits: state.habits.map((habit) =>
                habit.id === id ? { ...habit, ...updatedHabit } : habit
              ),
            }),
            false,
            'updateHabit'
          ),

        removeHabit: (id) =>
          set(
            (state) => ({
              habits: state.habits.filter((habit) => habit.id !== id),
              selectedHabitId: state.selectedHabitId === id ? null : state.selectedHabitId,
            }),
            false,
            'removeHabit'
          ),

        selectHabit: (id) =>
          set({ selectedHabitId: id }, false, 'selectHabit'),

        getHabitById: (id) => {
          const state = get()
          return state.habits.find((habit) => habit.id === id)
        },

        getHabitsByCategory: (category) => {
          const state = get()
          return state.habits.filter(
            (habit) => habit.category === category && !habit.isArchived
          )
        },

        getTodayHabits: () => {
          const state = get()
          const today = new Date()
          const dayOfWeek = today.getDay() // 0 = Sunday, 6 = Saturday
          const dayMask = 1 << dayOfWeek

          return state.habits.filter((habit) => {
            if (habit.isArchived) return false
            
            // Daily habits
            if (habit.frequencyType === 'daily') {
              // If no specific days set, show every day
              if (!habit.frequencyDays) return true
              // Check if today is in the frequency days
              return (habit.frequencyDays & dayMask) === dayMask
            }
            
            // For weekly/monthly habits, we'd need more complex logic
            // For now, show them all
            return true
          })
        },

        clearHabits: () =>
          set({ habits: [], selectedHabitId: null }, false, 'clearHabits'),
      }),
      {
        name: 'habits-v2-storage',
        partialize: (state) => ({
          // Only persist the selected habit ID
          selectedHabitId: state.selectedHabitId,
        }),
      }
    ),
    {
      name: 'habits-v2-store',
    }
  )
)