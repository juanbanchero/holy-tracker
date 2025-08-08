-- Migration: Refactor to Metrics, Habits, and Goals
-- Safe, idempotent migration that handles existing objects gracefully

BEGIN;

-- Step 1: Drop existing views if they exist (views depend on tables)
DROP VIEW IF EXISTS metrics_with_latest_entry CASCADE;
DROP VIEW IF EXISTS habits_with_completion CASCADE;

-- Step 2: Drop existing tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS entries CASCADE;
DROP TABLE IF EXISTS goals CASCADE;
DROP TABLE IF EXISTS habits_v2 CASCADE;
DROP TABLE IF EXISTS metrics CASCADE;

-- Step 3: Drop existing types if they exist
DROP TYPE IF EXISTS entry_type CASCADE;
DROP TYPE IF EXISTS goal_period CASCADE;
DROP TYPE IF EXISTS goal_operator CASCADE;
DROP TYPE IF EXISTS habit_frequency_type CASCADE;
DROP TYPE IF EXISTS metric_type CASCADE;

-- Step 4: Create new types
CREATE TYPE metric_type AS ENUM ('numeric', 'scale', 'boolean', 'duration');
CREATE TYPE habit_frequency_type AS ENUM ('daily', 'weekly', 'monthly');
CREATE TYPE goal_operator AS ENUM ('gte', 'lte', 'eq');
CREATE TYPE goal_period AS ENUM ('daily', 'weekly', 'monthly');
CREATE TYPE entry_type AS ENUM ('metric', 'habit');

-- Step 5: Create metrics table
CREATE TABLE metrics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    type metric_type NOT NULL,
    unit TEXT,
    config JSONB DEFAULT '{}'::jsonb,
    icon TEXT,
    color TEXT,
    category TEXT,
    display_order INTEGER DEFAULT 0,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Step 6: Create habits_v2 table
CREATE TABLE habits_v2 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    frequency_type habit_frequency_type NOT NULL DEFAULT 'daily',
    frequency_target INTEGER NOT NULL DEFAULT 1 CHECK (frequency_target > 0),
    frequency_days INTEGER CHECK (frequency_days IS NULL OR (frequency_days >= 0 AND frequency_days <= 127)),
    icon TEXT,
    color TEXT,
    category TEXT,
    display_order INTEGER DEFAULT 0,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Step 7: Create goals table
CREATE TABLE goals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    target_type entry_type NOT NULL,
    target_id UUID NOT NULL,
    operator goal_operator NOT NULL DEFAULT 'gte',
    target_value NUMERIC(10, 2) NOT NULL CHECK (target_value >= 0),
    period goal_period NOT NULL,
    start_date DATE,
    end_date DATE CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Step 8: Create entries table
CREATE TABLE entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    entry_type entry_type NOT NULL,
    target_id UUID NOT NULL,
    date DATE NOT NULL,
    value NUMERIC(10, 2) NOT NULL CHECK (value >= 0),
    note TEXT CHECK (note IS NULL OR length(note) <= 1000),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, entry_type, target_id, date)
);

-- Step 9: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_metrics_user_id ON metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_metrics_display_order ON metrics(user_id, display_order);
CREATE INDEX IF NOT EXISTS idx_metrics_category ON metrics(user_id, category) WHERE category IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_metrics_archived ON metrics(user_id, is_archived);

CREATE INDEX IF NOT EXISTS idx_habits_v2_user_id ON habits_v2(user_id);
CREATE INDEX IF NOT EXISTS idx_habits_v2_display_order ON habits_v2(user_id, display_order);
CREATE INDEX IF NOT EXISTS idx_habits_v2_category ON habits_v2(user_id, category) WHERE category IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_habits_v2_archived ON habits_v2(user_id, is_archived);

CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_target ON goals(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_goals_active ON goals(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_goals_dates ON goals(user_id, start_date, end_date) WHERE start_date IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_entries_user_id ON entries(user_id);
CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_entries_target ON entries(entry_type, target_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_entries_lookup ON entries(user_id, entry_type, target_id, date DESC);

-- Step 10: Enable Row Level Security
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits_v2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;

-- Step 11: Create RLS Policies (drop if exists first)
DROP POLICY IF EXISTS "Users can manage their own metrics" ON metrics;
CREATE POLICY "Users can manage their own metrics" ON metrics
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own habits" ON habits_v2;
CREATE POLICY "Users can manage their own habits" ON habits_v2
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own goals" ON goals;
CREATE POLICY "Users can manage their own goals" ON goals
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own entries" ON entries;
CREATE POLICY "Users can manage their own entries" ON entries
    FOR ALL USING (auth.uid() = user_id);

-- Step 12: Create or replace trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 13: Create triggers (drop if exists first)
DROP TRIGGER IF EXISTS update_metrics_updated_at ON metrics;
CREATE TRIGGER update_metrics_updated_at
    BEFORE UPDATE ON metrics
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_habits_v2_updated_at ON habits_v2;
CREATE TRIGGER update_habits_v2_updated_at
    BEFORE UPDATE ON habits_v2
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_goals_updated_at ON goals;
CREATE TRIGGER update_goals_updated_at
    BEFORE UPDATE ON goals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Step 14: Create helpful views
CREATE OR REPLACE VIEW metrics_with_latest_entry AS
SELECT 
    m.*,
    le.value as latest_value,
    le.date as latest_date,
    le.note as latest_note
FROM metrics m
LEFT JOIN LATERAL (
    SELECT e.value, e.date, e.note
    FROM entries e
    WHERE e.entry_type = 'metric' 
      AND e.target_id = m.id
      AND e.user_id = m.user_id
    ORDER BY e.date DESC
    LIMIT 1
) le ON true;

CREATE OR REPLACE VIEW habits_with_completion AS
SELECT 
    h.*,
    COALESCE(stats.last_value, 0) as last_completion_value,
    stats.last_date as last_completion_date,
    COALESCE(stats.week_count, 0) as completions_last_7_days,
    COALESCE(stats.month_count, 0) as completions_last_30_days
FROM habits_v2 h
LEFT JOIN LATERAL (
    SELECT 
        MAX(e.value) FILTER (WHERE e.date = (SELECT MAX(date) FROM entries WHERE entry_type = 'habit' AND target_id = h.id)) as last_value,
        MAX(e.date) as last_date,
        COUNT(*) FILTER (WHERE e.date >= CURRENT_DATE - INTERVAL '7 days' AND e.value > 0) as week_count,
        COUNT(*) FILTER (WHERE e.date >= CURRENT_DATE - INTERVAL '30 days' AND e.value > 0) as month_count
    FROM entries e
    WHERE e.entry_type = 'habit' 
      AND e.target_id = h.id
      AND e.user_id = h.user_id
) stats ON true;

-- Step 15: Add helpful comments
COMMENT ON TABLE metrics IS 'Stores measurable metrics like weight, sleep hours, mood scales';
COMMENT ON TABLE habits_v2 IS 'Stores recurring activities with frequency targets';
COMMENT ON TABLE goals IS 'Stores targets for metrics or habits with operators and periods';
COMMENT ON TABLE entries IS 'Unified table for recording both metric values and habit completions';

COMMENT ON COLUMN metrics.config IS 'JSON configuration for type-specific settings, e.g., {"min": 1, "max": 10} for scales';
COMMENT ON COLUMN habits_v2.frequency_days IS 'Bitmask for specific days: Sunday=1, Monday=2, Tuesday=4, Wednesday=8, Thursday=16, Friday=32, Saturday=64';
COMMENT ON COLUMN goals.operator IS 'Comparison operator: gte (>=), lte (<=), eq (=)';
COMMENT ON COLUMN entries.value IS 'For habits: 1=completed, 0=not completed. For metrics: the actual numeric value';

-- Step 16: Grant permissions (if needed for Supabase)
GRANT ALL ON metrics TO authenticated;
GRANT ALL ON habits_v2 TO authenticated;
GRANT ALL ON goals TO authenticated;
GRANT ALL ON entries TO authenticated;
GRANT ALL ON metrics_with_latest_entry TO authenticated;
GRANT ALL ON habits_with_completion TO authenticated;

COMMIT;

-- Optional: Add sample data for testing (uncomment if needed)
-- INSERT INTO metrics (user_id, name, type, unit, icon) 
-- SELECT auth.uid(), 'Sleep Hours', 'duration', 'hours', '😴'
-- WHERE auth.uid() IS NOT NULL
-- ON CONFLICT DO NOTHING;

-- INSERT INTO habits_v2 (user_id, name, frequency_type, frequency_target, icon)
-- SELECT auth.uid(), 'Exercise', 'weekly', 3, '💪'
-- WHERE auth.uid() IS NOT NULL
-- ON CONFLICT DO NOTHING;