-- Soft delete: keep goal row, set deleted_at and optional cancellation reason.
ALTER TABLE goals ADD COLUMN deleted_at TEXT NOT NULL DEFAULT '';
ALTER TABLE goals ADD COLUMN deletion_reason TEXT NOT NULL DEFAULT '';
ALTER TABLE goals ADD COLUMN deletion_reason_other TEXT NOT NULL DEFAULT '';
