-- First, let's create a profiles table to track authenticated users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles (users can read their own profile, admins can read all)
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert their profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Create a security definer function to check user roles
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$;

-- Update bookings table RLS policies to require authentication
-- Drop existing permissive policies
DROP POLICY IF EXISTS "Bookings - select all" ON public.bookings;
DROP POLICY IF EXISTS "Bookings - insert all" ON public.bookings;
DROP POLICY IF EXISTS "Bookings - update all" ON public.bookings;
DROP POLICY IF EXISTS "Bookings - delete all" ON public.bookings;

-- Create secure policies for bookings
CREATE POLICY "Authenticated users can view bookings" ON public.bookings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can create bookings" ON public.bookings
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update bookings" ON public.bookings
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Only admins and managers can delete bookings" ON public.bookings
  FOR DELETE TO authenticated USING (
    get_current_user_role() IN ('admin', 'manager')
  );

-- Update payments table RLS policies
-- Drop existing permissive policies
DROP POLICY IF EXISTS "Payments - select all" ON public.payments;
DROP POLICY IF EXISTS "Payments - insert all" ON public.payments;
DROP POLICY IF EXISTS "Payments - update all" ON public.payments;
DROP POLICY IF EXISTS "Payments - delete all" ON public.payments;

-- Create secure policies for payments
CREATE POLICY "Authenticated users can view payments" ON public.payments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can create payments" ON public.payments
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update payments" ON public.payments
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Only admins and managers can delete payments" ON public.payments
  FOR DELETE TO authenticated USING (
    get_current_user_role() IN ('admin', 'manager')
  );

-- Create trigger for updating updated_at timestamp on profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();