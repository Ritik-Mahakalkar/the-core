
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/data/types';
import { supabase } from '@/integrations/supabase/client';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  checkingAuth: boolean;
  supabaseUser: SupabaseUser | null;
  session: Session | null;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    console.log('AuthProvider: Setting up auth state listener');
    let mounted = true;

    // Add timeout fallback to prevent infinite loading
    const authTimeout = setTimeout(() => {
      if (mounted) {
        console.log('AuthProvider: Auth check timed out, stopping loading');
        setCheckingAuth(false);
        setAuthError('Authentication check timed out. Please refresh the page.');
      }
    }, 5000); // 5 seconds timeout

  const fetchUserProfile = async (userId: string, retryCount = 0): Promise<User | null> => {
      try {
        console.log(`AuthProvider: Fetching profile for user ${userId}, attempt ${retryCount + 1}`);
        
        // Fetch profile and role in parallel with timeout
        const profilePromise = supabase
          .from('profiles')
          .select('user_id, name, email, created_at')
          .eq('user_id', userId)
          .single();

        // Fetch role from secure user_roles table (not the user-editable profiles table)
        const rolePromise = supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId)
          .single();
          
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Profile fetch timeout')), 3000)
        );
        
        const [profileResult, roleResult] = await Promise.race([
          Promise.all([profilePromise, rolePromise]),
          timeoutPromise.then(() => { throw new Error('Profile fetch timeout'); })
        ]) as any;

        if (profileResult.error) {
          console.error('AuthProvider: Error fetching profile:', profileResult.error);
          if ((profileResult.error.message?.includes('timeout') || profileResult.error.code === 'PGRST116') && retryCount < 1) {
            console.log('AuthProvider: Retrying profile fetch...');
            await new Promise(resolve => setTimeout(resolve, 1000));
            return fetchUserProfile(userId, retryCount + 1);
          }
          throw profileResult.error;
        }

        if (profileResult.data) {
          // Use role from secure user_roles table, fallback to 'staff' if not found
          const secureRole = roleResult.data?.role || 'staff';
          
          const user: User = {
            id: profileResult.data.user_id,
            name: profileResult.data.name,
            email: profileResult.data.email,
            role: secureRole as 'admin' | 'manager' | 'staff',
            createdAt: new Date(profileResult.data.created_at),
          };
          console.log('AuthProvider: Profile fetched successfully with secure role:', user);
          return user;
        }
        
        console.log('AuthProvider: No profile found for user');
        return null;
      } catch (error) {
        console.error('AuthProvider: Failed to fetch user profile:', error);
        return null;
      }
    };

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        console.log('AuthProvider: Auth state changed:', event, session?.user?.id);
        
        try {
          setSession(session);
          setSupabaseUser(session?.user ?? null);
          setAuthError(null);
          
          if (session?.user) {
            try {
              const user = await fetchUserProfile(session.user.id);
              if (mounted) {
                setCurrentUser(user);
                clearTimeout(authTimeout);
                setCheckingAuth(false);
                console.log('AuthProvider: Profile loaded successfully');
              }
            } catch (error) {
              console.error('AuthProvider: Profile fetch failed:', error);
              if (mounted) {
                // Even if profile fetch fails, we can still authenticate with basic user info
                const basicUser: User = {
                  id: session.user.id,
                  name: session.user.email || 'Unknown User',
                  email: session.user.email || '',
                  role: 'staff', // Default role
                  createdAt: new Date(),
                };
                setCurrentUser(basicUser);
                clearTimeout(authTimeout);
                setCheckingAuth(false);
                console.log('AuthProvider: Using basic user info after profile fetch failure');
              }
            }
          } else {
            if (mounted) {
              setCurrentUser(null);
              clearTimeout(authTimeout);
              setCheckingAuth(false);
            }
          }
        } catch (error) {
          console.error('AuthProvider: Error in auth state change handler:', error);
          if (mounted) {
            setAuthError('Failed to load user profile. Please try refreshing the page.');
            setCurrentUser(null);
          }
        } finally {
          if (mounted) {
            clearTimeout(authTimeout);
            setCheckingAuth(false);
            console.log('AuthProvider: Auth check completed');
          }
        }
      }
    );

    // Check for existing session
    const checkInitialSession = async () => {
      try {
        console.log('AuthProvider: Checking for existing session');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('AuthProvider: Error getting session:', error);
          throw error;
        }
        
        if (!session && mounted) {
          console.log('AuthProvider: No existing session found');
          clearTimeout(authTimeout);
          setCheckingAuth(false);
        }
        // If session exists, the onAuthStateChange handler will handle it
      } catch (error) {
        console.error('AuthProvider: Error checking initial session:', error);
        if (mounted) {
          setAuthError('Failed to check authentication status. Please refresh the page.');
          clearTimeout(authTimeout);
          setCheckingAuth(false);
        }
      }
    };

    checkInitialSession();

    return () => {
      mounted = false;
      clearTimeout(authTimeout);
      subscription.unsubscribe();
    };
  }, []);

  const login = (user: User) => {
    setCurrentUser(user);
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
    setCurrentUser(null);
    setSupabaseUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      isAuthenticated: !!currentUser && !!session,
      login, 
      logout,
      checkingAuth,
      supabaseUser,
      session,
      authError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
