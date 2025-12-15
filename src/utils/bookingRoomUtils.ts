import { Booking } from '@/data/types';

// Helper function to get all room IDs from a booking (handles both single and multiple rooms)
export const getAllRoomIdsFromBooking = (booking: Booking): string[] => {
  if (booking.roomIds && booking.roomIds.length > 0) {
    return booking.roomIds;
  }
  return [booking.roomId];
};

// Helper function to calculate required rooms for a booking based on pax count
export const calculateRequiredRooms = (paxCount: number, roomCapacity: number = 4): number => {
  return Math.ceil(paxCount / roomCapacity);
};

// Helper function to check if a booking requires multiple rooms
export const isMultipleRoomsBooking = (booking: Booking): boolean => {
  return booking.roomIds && booking.roomIds.length > 1;
};

// Helper function to get a display string for multiple rooms
export const getMultipleRoomsDisplay = (booking: Booking): string => {
  const roomIds = getAllRoomIdsFromBooking(booking);
  if (roomIds.length === 1) {
    return '';
  }
  return `Multiple Tents Required - This booking requires ${roomIds.length} tents total for ${booking.paxCount} guests.`;
};