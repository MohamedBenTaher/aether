-- Add optional longer description to goals (supports markdown)
ALTER TABLE goals ADD COLUMN description TEXT NOT NULL DEFAULT '';
