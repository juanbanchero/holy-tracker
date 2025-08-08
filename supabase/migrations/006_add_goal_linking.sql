-- Migration: Add linking fields to goals table for multiple metrics and habits
-- This allows goals to be linked to multiple metrics and habits, not just one target

BEGIN;

-- Step 1: Add new columns for linking to multiple targets
ALTER TABLE goals ADD COLUMN IF NOT EXISTS linked_metric_ids UUID[] DEFAULT '{}';
ALTER TABLE goals ADD COLUMN IF NOT EXISTS linked_habit_ids UUID[] DEFAULT '{}';

-- Step 2: Add comments for clarity
COMMENT ON COLUMN goals.linked_metric_ids IS 'Array of metric IDs this goal is linked to';
COMMENT ON COLUMN goals.linked_habit_ids IS 'Array of habit IDs this goal is linked to';

-- Step 3: Create indexes for better performance on array queries
CREATE INDEX IF NOT EXISTS idx_goals_linked_metrics ON goals USING GIN(linked_metric_ids);
CREATE INDEX IF NOT EXISTS idx_goals_linked_habits ON goals USING GIN(linked_habit_ids);

-- Step 4: Create a view that shows goals with their linked entities
CREATE OR REPLACE VIEW goals_with_links AS
SELECT 
    g.*,
    COALESCE(
        ARRAY_AGG(DISTINCT m.name) FILTER (WHERE m.id = ANY(g.linked_metric_ids)),
        '{}'::text[]
    ) as linked_metric_names,
    COALESCE(
        ARRAY_AGG(DISTINCT h.name) FILTER (WHERE h.id = ANY(g.linked_habit_ids)),
        '{}'::text[]
    ) as linked_habit_names
FROM goals g
LEFT JOIN metrics m ON m.id = ANY(g.linked_metric_ids)
LEFT JOIN habits_v2 h ON h.id = ANY(g.linked_habit_ids)
GROUP BY g.id;

-- Step 5: Grant permissions
GRANT ALL ON goals_with_links TO authenticated;

COMMIT;