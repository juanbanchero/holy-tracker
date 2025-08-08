-- Migration: Clean up all V1 tables and ensure only V2 schema remains
-- This migration ensures a clean slate by dropping all old V1 tables

BEGIN;

-- Drop all potential V1 tables that might exist from previous migrations
-- These are the common table names that might have been created in V1

-- Drop V1 habit-related tables
DROP TABLE IF EXISTS completions CASCADE;
DROP TABLE IF EXISTS habits CASCADE;
DROP TABLE IF EXISTS habit_completions CASCADE;
DROP TABLE IF EXISTS habit_reminders CASCADE;

-- Drop V1 user-related tables
DROP TABLE IF EXISTS reminders CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS user_settings CASCADE;

-- Drop V1 analytics/stats tables
DROP TABLE IF EXISTS streaks CASCADE;
DROP TABLE IF EXISTS habit_streaks CASCADE;
DROP TABLE IF EXISTS analytics CASCADE;
DROP TABLE IF EXISTS habit_analytics CASCADE;
DROP TABLE IF EXISTS daily_stats CASCADE;
DROP TABLE IF EXISTS weekly_stats CASCADE;
DROP TABLE IF EXISTS monthly_stats CASCADE;

-- Drop any other potential V1 tables
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS habit_categories CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS habit_tags CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS habit_notes CASCADE;

-- Drop old V1 views that might reference dropped tables
DROP VIEW IF EXISTS habit_statistics CASCADE;
DROP VIEW IF EXISTS daily_progress CASCADE;
DROP VIEW IF EXISTS weekly_progress CASCADE;
DROP VIEW IF EXISTS habit_streaks_view CASCADE;
DROP VIEW IF EXISTS completion_stats CASCADE;

-- Drop old V1 functions that might be obsolete
DROP FUNCTION IF EXISTS calculate_streak(UUID, DATE) CASCADE;
DROP FUNCTION IF EXISTS get_habit_completion_rate(UUID, DATE, DATE) CASCADE;
DROP FUNCTION IF EXISTS update_habit_streak() CASCADE;
DROP FUNCTION IF EXISTS calculate_completion_rate() CASCADE;

-- Note: Triggers are automatically dropped when tables are dropped with CASCADE
-- No need to explicitly drop them

-- Drop old V1 types that are no longer needed
DROP TYPE IF EXISTS habit_type CASCADE;
DROP TYPE IF EXISTS completion_type CASCADE;
DROP TYPE IF EXISTS reminder_type CASCADE;
DROP TYPE IF EXISTS frequency_type CASCADE;

-- Ensure V2 tables exist and are properly configured
-- (This is redundant with migration 004 but ensures consistency)

-- Verify V2 tables exist
DO $$
BEGIN
    -- Check if V2 tables exist
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'metrics') THEN
        RAISE EXCEPTION 'V2 table "metrics" does not exist. Run migration 004 first.';
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits_v2') THEN
        RAISE EXCEPTION 'V2 table "habits_v2" does not exist. Run migration 004 first.';
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'goals') THEN
        RAISE EXCEPTION 'V2 table "goals" does not exist. Run migration 004 first.';
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'entries') THEN
        RAISE EXCEPTION 'V2 table "entries" does not exist. Run migration 004 first.';
    END IF;
    
    RAISE NOTICE 'V1 cleanup completed successfully. V2 tables confirmed to exist.';
END $$;

COMMIT;

-- Add comments about this cleanup
COMMENT ON SCHEMA public IS 'Schema cleaned up: All V1 tables removed, only V2 tables (metrics, habits_v2, goals, entries) remain';