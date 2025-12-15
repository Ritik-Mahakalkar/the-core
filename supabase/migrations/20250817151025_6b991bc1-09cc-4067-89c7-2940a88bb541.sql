-- Fix admin user role in database
UPDATE profiles 
SET role = 'admin', updated_at = now() 
WHERE email = 'admin@thecorepench.com';

-- Create user management functions for Supabase integration
CREATE OR REPLACE FUNCTION public.create_user_with_profile(
  p_email TEXT,
  p_password TEXT,
  p_name TEXT,
  p_role TEXT DEFAULT 'staff',
  p_mobile TEXT DEFAULT ''
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  new_user_id UUID;
BEGIN
  -- This function would be called from the client after creating the user via supabase.auth.signUp
  -- We can't create auth users from SQL, so this is just a placeholder for the profile creation logic
  -- The actual user creation will be handled in the frontend
  RETURN 'This function is for reference - actual user creation happens via supabase.auth.signUp in frontend';
END;
$$;