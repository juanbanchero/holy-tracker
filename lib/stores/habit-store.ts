import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Habit, HabitCompletion } from '@/lib/db/schema'

interface HabitState {
  habits: Habit[]
  completions: HabitCompletion[]
  selectedDate: Date
  isLoading: boolean
  error: string | null
  
  // Actions
  setHabits: (habits: Habit[]) => void
  setCompletions: (completions: HabitCompletion[]) => void
  setSelectedDate: (date: Date) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  addHabit: (habit: Habit) => void
  updateHabit: (id: string, habit: Partial<Habit>) => void
  deleteHabit: (id: string) => void
  toggleCompletion: (habitId: string, date: string, value: number) => void
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set) => ({
      habits: [],
      completions: [],
      selectedDate: new Date(),
      isLoading: false,
      error: null,

      setHabits: (habits) => set({ habits }),
      setCompletions: (completions) => set({ completions }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      
      addHabit: (habit) => 
        set((state) => ({ habits: [...state.habits, habit] })),
      
      updateHabit: (id, updatedHabit) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...updatedHabit } : h
          ),
        })),
      
      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
        })),
      
      toggleCompletion: (habitId, date, value) =>
        set((state) => {
          const existingIndex = state.completions.findIndex(
            (c) => c.habitId === habitId && c.date === date
          )
          
          if (existingIndex >= 0) {
            const newCompletions = [...state.completions]
            newCompletions[existingIndex] = {
              ...newCompletions[existingIndex],
              value: value.toString(),
            }
            return { completions: newCompletions }
          }
          
          return state
        }),
    }),
    {
      name: 'habit-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedDate: state.selectedDate,
      }),
    }
  )
)