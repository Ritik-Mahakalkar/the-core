-- Fix 1: Allow admins to view all profiles for user management
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;

CREATE POLICY "Users can view profiles" ON profiles
FOR SELECT USING (
  auth.uid() = user_id OR
  has_role(auth.uid(), 'admin'::app_role)
);

-- Fix 2: Remove the duplicate role column from profiles table
-- First update the handle_new_user trigger to not set role in profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Insert into profiles (without role - roles are managed in user_roles table only)
  INSERT INTO public.profiles (user_id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  
  -- Insert into user_roles (this is the authoritative source for roles)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'staff'::app_role);
  
  RETURN NEW;
END;
$$;

-- Now drop the role column from profiles
ALTER TABLE public.profiles DROP COLUMN IF EXISTS role;