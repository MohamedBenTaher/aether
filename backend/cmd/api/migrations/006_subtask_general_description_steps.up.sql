-- Add general_description (short summary) and steps (detailed markdown; current description content).
ALTER TABLE subtasks ADD COLUMN general_description TEXT NOT NULL DEFAULT '';
ALTER TABLE subtasks ADD COLUMN steps TEXT NOT NULL DEFAULT '';
-- Migrate existing description into steps.
UPDATE subtasks SET steps = description WHERE steps = '';
