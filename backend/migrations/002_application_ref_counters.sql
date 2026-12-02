-- Remembers the last number issued per year, so that a deleted application's
-- reference is never issued again.
BEGIN;

CREATE TABLE application_ref_counters (
    year INTEGER PRIMARY KEY,
    last_sequence INTEGER NOT NULL CHECK (last_sequence > 0)
);

-- Keeps the table off Supabase's public API; the backend connects as the table owner.
ALTER TABLE application_ref_counters ENABLE ROW LEVEL SECURITY;

-- Continue from the references already issued.
INSERT INTO application_ref_counters (year, last_sequence)
SELECT split_part(application_ref, '-', 2)::int, MAX(split_part(application_ref, '-', 3)::int)
FROM loan_applications
WHERE application_ref ~ '^SC-[0-9]{4}-[0-9]+$'
GROUP BY 1
HAVING MAX(split_part(application_ref, '-', 3)::int) > 0;

COMMIT;
