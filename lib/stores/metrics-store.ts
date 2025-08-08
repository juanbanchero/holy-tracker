import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Metric } from '@/lib/types/entities'

interface MetricsState {
  metrics: Metric[]
  selectedMetricId: string | null
  setMetrics: (metrics: Metric[]) => void
  addMetric: (metric: Metric) => void
  updateMetric: (id: string, metric: Partial<Metric>) => void
  removeMetric: (id: string) => void
  selectMetric: (id: string | null) => void
  getMetricById: (id: string) => Metric | undefined
  getMetricsByCategory: (category: string) => Metric[]
  clearMetrics: () => void
}

export const useMetricsStore = create<MetricsState>()(
  devtools(
    persist(
      (set, get) => ({
        metrics: [],
        selectedMetricId: null,

        setMetrics: (metrics) => 
          set({ metrics }, false, 'setMetrics'),

        addMetric: (metric) =>
          set(
            (state) => ({ 
              metrics: [...state.metrics, metric] 
            }),
            false,
            'addMetric'
          ),

        updateMetric: (id, updatedMetric) =>
          set(
            (state) => ({
              metrics: state.metrics.map((metric) =>
                metric.id === id ? { ...metric, ...updatedMetric } : metric
              ),
            }),
            false,
            'updateMetric'
          ),

        removeMetric: (id) =>
          set(
            (state) => ({
              metrics: state.metrics.filter((metric) => metric.id !== id),
              selectedMetricId: state.selectedMetricId === id ? null : state.selectedMetricId,
            }),
            false,
            'removeMetric'
          ),

        selectMetric: (id) =>
          set({ selectedMetricId: id }, false, 'selectMetric'),

        getMetricById: (id) => {
          const state = get()
          return state.metrics.find((metric) => metric.id === id)
        },

        getMetricsByCategory: (category) => {
          const state = get()
          return state.metrics.filter(
            (metric) => metric.category === category && !metric.isArchived
          )
        },

        clearMetrics: () =>
          set({ metrics: [], selectedMetricId: null }, false, 'clearMetrics'),
      }),
      {
        name: 'metrics-storage',
        partialize: (state) => ({
          // Only persist the selected metric ID, not the actual metrics
          // Metrics will be fetched fresh from the server
          selectedMetricId: state.selectedMetricId,
        }),
      }
    ),
    {
      name: 'metrics-store',
    }
  )
)