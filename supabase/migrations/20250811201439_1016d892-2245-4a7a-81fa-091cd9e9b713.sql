
-- Add created_by to bookings (nullable so existing rows aren’t affected)
ALTER TABLE public.bookings
ADD COLUMN IF NOT EXISTS created_by text;

-- Optional: index if you plan to filter/group by this frequently
CREATE INDEX IF NOT EXISTS idx_bookings_created_by ON public.bookings (created_by);
