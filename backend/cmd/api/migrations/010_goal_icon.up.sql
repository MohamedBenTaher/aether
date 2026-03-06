-- Icon name from app icon library (e.g. goals, code, book); empty = default flag icon
ALTER TABLE goals ADD COLUMN icon TEXT NOT NULL DEFAULT '';
