-- Notification preferences and push token for daily reminder
ALTER TABLE users ADD COLUMN daily_reminder_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN daily_reminder_time TEXT NOT NULL DEFAULT '09:00';
ALTER TABLE users ADD COLUMN push_token TEXT;
ALTER TABLE users ADD COLUMN last_nudge_sent_at TEXT;
