-- Drop existing overly permissive policies on payments table
DROP POLICY IF EXISTS "Authenticated users can create payments" ON public.payments;
DROP POLICY IF EXISTS "Authenticated users can update payments" ON public.payments;
DROP POLICY IF EXISTS "Authenticated users can view payments" ON public.payments;

-- Create role-based SELECT policy: admins/managers see all, staff only see payments for their bookings
CREATE POLICY "Role-based payment view access" 
ON public.payments 
FOR SELECT 
USING (
  get_current_user_role() IN ('admin', 'manager') OR
  EXISTS (
    SELECT 1 FROM public.bookings 
    WHERE bookings.id = payments.booking_id 
    AND bookings.created_by = auth.uid()::text
  )
);

-- Create role-based INSERT policy: admins/managers can insert any, staff only for their bookings
CREATE POLICY "Role-based payment insert access" 
ON public.payments 
FOR INSERT 
WITH CHECK (
  get_current_user_role() IN ('admin', 'manager') OR
  EXISTS (
    SELECT 1 FROM public.bookings 
    WHERE bookings.id = payments.booking_id 
    AND bookings.created_by = auth.uid()::text
  )
);

-- Create role-based UPDATE policy: admins/managers can update any, staff only for their bookings
CREATE POLICY "Role-based payment update access" 
ON public.payments 
FOR UPDATE 
USING (
  get_current_user_role() IN ('admin', 'manager') OR
  EXISTS (
    SELECT 1 FROM public.bookings 
    WHERE bookings.id = payments.booking_id 
    AND bookings.created_by = auth.uid()::text
  )
)
WITH CHECK (
  get_current_user_role() IN ('admin', 'manager') OR
  EXISTS (
    SELECT 1 FROM public.bookings 
    WHERE bookings.id = payments.booking_id 
    AND bookings.created_by = auth.uid()::text
  )
);