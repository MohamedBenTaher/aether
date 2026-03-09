-- Schedule subtasks on the calendar: date (YYYY-MM-DD) and start time (minutes from midnight)
ALTER TABLE subtasks ADD COLUMN scheduled_date TEXT NULL;
ALTER TABLE subtasks ADD COLUMN scheduled_start_minutes INTEGER NULL;
