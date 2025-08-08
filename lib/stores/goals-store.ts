import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Goal } from '@/lib/types/entities'

interface GoalsState {
  goals: Goal[]
  selectedGoalId: string | null
  setGoals: (goals: Goal[]) => void
  addGoal: (goal: Goal) => void
  updateGoal: (id: string, goal: Partial<Goal>) => void
  removeGoal: (id: string) => void
  selectGoal: (id: string | null) => void
  getGoalById: (id: string) => Goal | undefined
  getGoalsByTarget: (targetId: string) => Goal[]
  getActiveGoals: () => Goal[]
  clearGoals: () => void
}

export const useGoalsStore = create<GoalsState>()(
  devtools(
    persist(
      (set, get) => ({
        goals: [],
        selectedGoalId: null,

        setGoals: (goals) => 
          set({ goals }, false, 'setGoals'),

        addGoal: (goal) =>
          set(
            (state) => ({ 
              goals: [...state.goals, goal] 
            }),
            false,
            'addGoal'
          ),

        updateGoal: (id, updatedGoal) =>
          set(
            (state) => ({
              goals: state.goals.map((goal) =>
                goal.id === id ? { ...goal, ...updatedGoal } : goal
              ),
            }),
            false,
            'updateGoal'
          ),

        removeGoal: (id) =>
          set(
            (state) => ({
              goals: state.goals.filter((goal) => goal.id !== id),
              selectedGoalId: state.selectedGoalId === id ? null : state.selectedGoalId,
            }),
            false,
            'removeGoal'
          ),

        selectGoal: (id) =>
          set({ selectedGoalId: id }, false, 'selectGoal'),

        getGoalById: (id) => {
          const state = get()
          return state.goals.find((goal) => goal.id === id)
        },

        getGoalsByTarget: (targetId) => {
          const state = get()
          return state.goals.filter(
            (goal) => goal.targetId === targetId && goal.isActive
          )
        },

        getActiveGoals: () => {
          const state = get()
          return state.goals.filter((goal) => goal.isActive)
        },

        clearGoals: () =>
          set({ goals: [], selectedGoalId: null }, false, 'clearGoals'),
      }),
      {
        name: 'goals-storage',
        partialize: (state) => ({
          // Only persist the selected goal ID
          selectedGoalId: state.selectedGoalId,
        }),
      }
    ),
    {
      name: 'goals-store',
    }
  )
)