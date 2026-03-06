-- Store full goal title for display on goal detail page; title remains short for lists/cards
ALTER TABLE goals ADD COLUMN title_full TEXT NOT NULL DEFAULT '';
