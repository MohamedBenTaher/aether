-- AI-estimated difficulty for visibility; user feedback stored in difficulty_feedback.
ALTER TABLE subtasks ADD COLUMN estimated_difficulty TEXT NOT NULL DEFAULT '';
