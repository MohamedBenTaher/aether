-- Add optional duration per subtask (minutes)
ALTER TABLE subtasks ADD COLUMN estimated_duration_minutes INTEGER NOT NULL DEFAULT 0;
