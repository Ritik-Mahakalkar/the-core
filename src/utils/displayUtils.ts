import { getAllRooms } from '@/data/roomService';
import { getAllRoomIdsFromBooking } from './bookingRoomUtils';
import { Booking } from '@/data/types';

// Helper function to get room names display for a booking
export const getRoomNamesDisplay = (booking: Booking): string => {
  const roomIds = getAllRoomIdsFromBooking(booking);
  const allRooms = getAllRooms();
  
  if (roomIds.length === 1) {
    const room = allRooms.find(r => r.id === roomIds[0]);
    return room ? `${room.name} (${room.type})` : 'Unknown Room';
  }
  
  const roomNames = roomIds.map(roomId => {
    const room = allRooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown Room';
  });
  
  return `${roomNames.join(', ')} (${roomIds.length} tents)`;
};

// Helper function to get user display name from user ID
export const getUserDisplayName = async (userId: string): Promise<string> => {
  try {
    // Try to get from Supabase profiles first
    const { supabase } = await import('@/integrations/supabase/client');
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('name')
      .eq('user_id', userId)
      .single();
    
    if (profile && !error) {
      return profile.name;
    }
    
    // Fallback: return a shortened user ID or 'Unknown User'
    return userId ? `${userId.substring(0, 8)}...` : 'Unknown User';
  } catch (error) {
    console.error('Error fetching user display name:', error);
    return userId ? `${userId.substring(0, 8)}...` : 'Unknown User';
  }
};