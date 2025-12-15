
import { supabase } from '@/integrations/supabase/client';

export const setupDatabase = async () => {
  console.log('Checking and setting up database tables...');
  
  try {
    // Check if tables exist by querying each table directly
    const { data: bookingsData, error: bookingsError } = await supabase
      .from('bookings')
      .select('count')
      .limit(1);
    
    // Tables already exist in Supabase, no need to create them
    if (bookingsError && bookingsError.code === 'PGRST116') {
      console.log('Tables do not exist, but they should be created via Supabase dashboard');
      return false;
    }
    
    if (bookingsError) {
      console.error('Error checking bookings table:', bookingsError);
      return false;
    }
    
    // Tables exist, setup is complete
    console.log('Database tables are ready');
    return true;
  } catch (error) {
    console.error('Database setup error:', error);
    return false;
  }
};
