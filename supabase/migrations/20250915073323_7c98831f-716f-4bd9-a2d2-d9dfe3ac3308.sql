-- Add room_ids column to bookings table to support multi-room bookings
ALTER TABLE public.bookings 
ADD COLUMN room_ids JSONB DEFAULT NULL;

-- Create index for better performance when querying room_ids
CREATE INDEX idx_bookings_room_ids ON public.bookings USING GIN(room_ids);

-- Add a comment to explain the column usage
COMMENT ON COLUMN public.bookings.room_ids IS 'Array of room IDs for multi-room bookings. When null, use room_id for single room bookings.';