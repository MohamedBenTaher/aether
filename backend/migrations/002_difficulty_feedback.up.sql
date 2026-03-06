-- Add completion difficulty feedback to subtasks
ALTER TABLE subtasks ADD COLUMN difficulty_feedback TEXT DEFAULT '';
