export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      habits: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'binary' | 'numeric'
          icon: string | null
          color: string | null
          frequency_type: 'daily' | 'weekly' | 'custom'
          frequency_target: number
          unit: string | null
          goal: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: 'binary' | 'numeric'
          icon?: string | null
          color?: string | null
          frequency_type?: 'daily' | 'weekly' | 'custom'
          frequency_target?: number
          unit?: string | null
          goal?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'binary' | 'numeric'
          icon?: string | null
          color?: string | null
          frequency_type?: 'daily' | 'weekly' | 'custom'
          frequency_target?: number
          unit?: string | null
          goal?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      habit_completions: {
        Row: {
          id: string
          habit_id: string
          date: string
          value: number
          created_at: string
        }
        Insert: {
          id?: string
          habit_id: string
          date: string
          value: number
          created_at?: string
        }
        Update: {
          id?: string
          habit_id?: string
          date?: string
          value?: number
          created_at?: string
        }
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          timezone: string
          theme: 'light' | 'dark' | 'auto'
          notifications_enabled: boolean
          reminder_time: string | null
        }
        Insert: {
          id?: string
          user_id: string
          timezone?: string
          theme?: 'light' | 'dark' | 'auto'
          notifications_enabled?: boolean
          reminder_time?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          timezone?: string
          theme?: 'light' | 'dark' | 'auto'
          notifications_enabled?: boolean
          reminder_time?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}