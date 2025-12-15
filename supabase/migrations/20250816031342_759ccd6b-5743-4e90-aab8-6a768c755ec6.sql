-- Fix security issue: Restrict booking access based on user roles
-- Replace the overly permissive "Authenticated users can view bookings" policy

-- First, drop the existing overly permissive SELECT policy
DROP POLICY IF EXISTS "Authenticated users can view bookings" ON public.bookings;

-- Create new role-based SELECT policy
-- - Admins and managers can view all bookings
-- - Staff can only view bookings they created
CREATE POLICY "Role-based booking access" 
ON public.bookings 
FOR SELECT 
USING (
  get_current_user_role() = 'admin' OR 
  get_current_user_role() = 'manager' OR 
  (get_current_user_role() = 'staff' AND created_by = auth.uid()::text)
);

-- Also update the UPDATE policy to follow the same pattern for consistency
DROP POLICY IF EXISTS "Authenticated users can update bookings" ON public.bookings;

CREATE POLICY "Role-based booking updates" 
ON public.bookings 
FOR UPDATE 
USING (
  get_current_user_role() = 'admin' OR 
  get_current_user_role() = 'manager' OR 
  (get_current_user_role() = 'staff' AND created_by = auth.uid()::text)
) 
WITH CHECK (
  get_current_user_role() = 'admin' OR 
  get_current_user_role() = 'manager' OR 
  (get_current_user_role() = 'staff' AND created_by = auth.uid()::text)
);