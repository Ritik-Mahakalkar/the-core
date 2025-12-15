
import { Room, Booking } from './types';
import { getAllBookings } from './bookingService';

// Helper function to check room availability for dates
export const checkRoomAvailability = async (
  roomId: string, 
  checkIn: Date, 
  checkOut: Date, 
  excludeBookingId?: string
): Promise<boolean> => {
  const { getAllBookings } = await import('./bookingService');
  const { getAllRoomIdsFromBooking } = await import('../utils/bookingRoomUtils');
  const allBookings = await getAllBookings();
  
  // Convert to date strings for comparison
  const checkInStr = checkIn.toISOString().split('T')[0];
  const checkOutStr = checkOut.toISOString().split('T')[0];
  
  // Check if there are any overlapping bookings for this room
  const overlappingBooking = allBookings.find(booking => {
    // Skip the current booking if we're checking for an update
    if (excludeBookingId && booking.id === excludeBookingId) {
      return false;
    }
    
    // Skip cancelled bookings
    if (booking.status === 'cancelled') {
      return false;
    }
    
    // Get all room IDs for this booking (handles both single and multi-room bookings)
    const bookingRoomIds = getAllRoomIdsFromBooking(booking);
    
    // Check if the booking includes the room we're checking
    if (!bookingRoomIds.includes(roomId)) {
      return false;
    }
    
    // Convert booking dates to strings for comparison
    const bookingCheckIn = new Date(booking.checkIn).toISOString().split('T')[0];
    const bookingCheckOut = new Date(booking.checkOut).toISOString().split('T')[0];
    
    // Check for date overlap
    return checkInStr < bookingCheckOut && checkOutStr > bookingCheckIn;
  });
  
  // If we found an overlapping booking, the room is not available
  return !overlappingBooking;
};
