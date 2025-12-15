import { Booking, BookingStatus } from './types';
import { getRoomById } from './roomFinder';
import { updateRoomStatus } from './roomStatus';
import { checkRoomAvailability as checkRoomAvailabilityUtil } from './roomAvailability';

// Re-export the room availability check function
export const checkRoomAvailability = checkRoomAvailabilityUtil;

// Helper function to update room status based on booking status changes  
export const updateRoomStatusFromBooking = (booking: Booking, oldStatus?: BookingStatus): void => {
  const { getAllRoomIdsFromBooking } = require('../utils/bookingRoomUtils');
  const roomIds = getAllRoomIdsFromBooking(booking);
  
  roomIds.forEach((roomId: string) => {
    const room = getRoomById(roomId);
    
    if (room) {
      if (booking.status === 'checked_in') {
        // Mark room as occupied when checking in
        updateRoomStatus(room, 'occupied');
      } else if (oldStatus === ('checked_in' as BookingStatus) && booking.status !== ('checked_in' as BookingStatus)) {
        // Mark room as available when checking out or other status change from checked_in
        updateRoomStatus(room, 'available');
      }
    }
  });
};

// Helper function to get bookings for a specific room
export const getBookingsForRoom = async (roomId: string): Promise<Booking[]> => {
  // Import here to avoid circular dependency
  const { getAllBookings } = await import('./bookingService');
  const { getAllRoomIdsFromBooking } = await import('../utils/bookingRoomUtils');
  const allBookings = await getAllBookings();
  return allBookings.filter(booking => {
    const roomIds = getAllRoomIdsFromBooking(booking);
    return roomIds.includes(roomId);
  });
};

// Helper function to get recent bookings
export const getRecentBookings = async (count: number): Promise<Booking[]> => {
  // Import here to avoid circular dependency
  const { getAllBookings } = await import('./bookingService');
  const allBookings = await getAllBookings();
  return [...allBookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, count);
};