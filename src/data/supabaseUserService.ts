import { supabase } from '@/integrations/supabase/client';
import { User, UserRole } from './types';

export interface CreateUserData {
  name: string;
  email: string;
  role: UserRole;
  mobile?: string;
  password: string;
}

// Get all users from Supabase profiles and user_roles tables
export const getAllUsersFromSupabase = async (): Promise<User[]> => {
  try {
    // Fetch profiles and roles in parallel
    const [profilesResult, rolesResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('user_id, name, email, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('user_roles')
        .select('user_id, role')
    ]);

    if (profilesResult.error) {
      console.error('Error fetching profiles from Supabase:', profilesResult.error);
      return [];
    }

    // Create a map of user_id to role
    const roleMap = new Map<string, UserRole>();
    if (rolesResult.data) {
      rolesResult.data.forEach(r => {
        roleMap.set(r.user_id, r.role as UserRole);
      });
    }

    return profilesResult.data.map(profile => ({
      id: profile.user_id,
      name: profile.name,
      email: profile.email,
      role: roleMap.get(profile.user_id) || 'staff',
      createdAt: new Date(profile.created_at),
      mobile: '', // Mobile not stored in profiles table yet
    }));
  } catch (error) {
    console.error('Error in getAllUsersFromSupabase:', error);
    return [];
  }
};

// Create a new user in Supabase Auth and Profiles
export const createUserInSupabase = async (userData: CreateUserData): Promise<{ user: User | null; error: string | null }> => {
  try {
    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          name: userData.name,
          role: userData.role,
          mobile: userData.mobile || '',
        }
      }
    });

    if (authError) {
      return { user: null, error: authError.message };
    }

    if (!authData.user) {
      return { user: null, error: 'Failed to create user' };
    }

    // Update profile name and role in user_roles table
    const [profileUpdate, roleUpdate] = await Promise.all([
      supabase
        .from('profiles')
        .update({ name: userData.name })
        .eq('user_id', authData.user.id),
      supabase
        .from('user_roles')
        .update({ role: userData.role })
        .eq('user_id', authData.user.id)
    ]);

    if (profileUpdate.error) {
      console.error('Error updating profile:', profileUpdate.error);
    }
    if (roleUpdate.error) {
      console.error('Error updating user role:', roleUpdate.error);
    }

    const newUser: User = {
      id: authData.user.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      createdAt: new Date(),
      mobile: userData.mobile || '',
    };

    return { user: newUser, error: null };
  } catch (error) {
    console.error('Error creating user:', error);
    return { user: null, error: 'Failed to create user' };
  }
};

// Update user role in Supabase user_roles table (secure source of truth)
export const updateUserRoleInSupabase = async (userId: string, role: UserRole): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('user_roles')
      .update({ role })
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating user role:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateUserRoleInSupabase:', error);
    return false;
  }
};

// Delete user from Supabase (this will cascade delete the profile)
export const deleteUserFromSupabase = async (userId: string): Promise<boolean> => {
  try {
    // Note: We can't delete auth users from the client side for security reasons
    // In a real app, you would need an admin function or manual deletion
    // For now, we'll just mark the profile as inactive or delete the profile
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting user profile:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteUserFromSupabase:', error);
    return false;
  }
};