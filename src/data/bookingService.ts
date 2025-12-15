
import { Booking } from './types';
import { faker } from '@faker-js/faker';
import { syncRoomStatusesWithBookings } from './roomUtils';
import { updateRoomStatusFromBooking } from './bookingUtils';
import { 
  fetchBookingsFromSupabase,
  addBookingToSupabase,
  updateBookingInSupabase,
  deleteBookingFromSupabase 
} from './api/bookingApi';
import {
  getBookingsFromLocalStorage,
  saveBookingsToLocalStorage,
  addBookingToLocalStorage,
  updateBookingInLocalStorage,
  deleteBookingFromLocalStorage
} from './storage/bookingStorage';
import { checkRoomAvailability } from './bookingUtils';

// Main function to get all bookings
export const getAllBookings = async (): Promise<Booking[]> => {
  try {
    // Try to fetch from Supabase
    const supabaseBookings = await fetchBookingsFromSupabase();
    
    if (supabaseBookings) {
      return supabaseBookings;
    }
    
    // Fall back to local storage if Supabase fails
    return getBookingsFromLocalStorage();
  } catch (error) {
    console.error('Error in getAllBookings:', error);
    // Fall back to local storage in case of any error
    return getBookingsFromLocalStorage();
  }
};

// Add a new booking
export const addBooking = async (booking: Omit<Booking, 'id' | 'createdAt'>, createdByUserId?: string): Promise<Booking> => {
  console.log('🔍 Adding booking:', { booking, createdByUserId });
  
  // Import room utilities
  const { getAllRooms } = await import('./roomService');
  const { calculateRequiredRooms } = await import('../utils/bookingRoomUtils');
  
  // Get room details to calculate capacity
  const selectedRoom = getAllRooms().find(room => room.id === booking.roomId);
  if (!selectedRoom) {
    throw new Error('Selected room not found');
  }
  
  // Calculate required number of rooms (tents) based on pax count
  // Each tent can accommodate 4 people max (2 base + 2 extra beds)
  const maxCapacityPerRoom = selectedRoom.capacity + selectedRoom.maxExtraBeds; // Should be 2 + 2 = 4
  const requiredRooms = calculateRequiredRooms(booking.paxCount, maxCapacityPerRoom);
  
  let roomIds: string[] = [booking.roomId];
  
  // If more than one room is needed, find additional available rooms
  if (requiredRooms > 1) {
    const availableRooms = getAllRooms().filter(room => 
      room.status === 'available' && 
      room.type === selectedRoom.type &&
      room.id !== booking.roomId
    );
    
    // Check availability for additional rooms needed
    const additionalRoomIds: string[] = [];
    for (let i = 1; i < requiredRooms && i - 1 < availableRooms.length; i++) {
      const roomToCheck = availableRooms[i - 1];
      const isRoomAvailable = await checkRoomAvailability(roomToCheck.id, booking.checkIn, booking.checkOut);
      if (isRoomAvailable) {
        additionalRoomIds.push(roomToCheck.id);
      }
    }
    
    if (additionalRoomIds.length + 1 < requiredRooms) {
      throw new Error(`Not enough rooms available. Need ${requiredRooms} rooms but only ${additionalRoomIds.length + 1} are available for the selected dates.`);
    }
    
    roomIds = [booking.roomId, ...additionalRoomIds];
  } else {
    // Single room booking - check availability
    const isAvailable = await checkRoomAvailability(booking.roomId, booking.checkIn, booking.checkOut);
    if (!isAvailable) {
      console.error('❌ Room not available for dates:', booking.checkIn, booking.checkOut);
      throw new Error('Room is not available for the selected dates');
    }
  }
  
  const finalBooking: Booking = {
    ...booking,
    id: faker.string.uuid(),
    createdAt: new Date(),
    roomId: roomIds[0], // Primary room ID for backward compatibility
    roomIds: roomIds.length > 1 ? roomIds : undefined, // Store multiple room IDs only if more than 1
    createdBy: createdByUserId
  };
  
  // Try to add to Supabase first
  console.log('📡 Attempting to save to Supabase:', finalBooking.id);
  const supabaseResult = await addBookingToSupabase(finalBooking);
  console.log('📡 Supabase save result:', supabaseResult);
  
  // Always update local storage as fallback
  console.log('💾 Saving to local storage');
  const localResult = addBookingToLocalStorage(finalBooking);
  console.log('💾 Local storage result:', localResult);
  
  // Update room status if the booking status is checked_in
  if (booking.status === 'checked_in') {
    // Handle multiple rooms if present
    if (finalBooking.roomIds && finalBooking.roomIds.length > 1) {
      finalBooking.roomIds.forEach(roomId => {
        const room = getAllRooms().find(r => r.id === roomId);
        if (room) {
          updateRoomStatusFromBooking({ ...finalBooking, roomId }, undefined);
        }
      });
    } else {
      updateRoomStatusFromBooking(finalBooking);
    }
  }
  
  // Sync room statuses to ensure consistency
  await syncRoomStatusesWithBookings();
  
  return finalBooking;
};

// Update an existing booking
export const updateBooking = async (updatedBooking: Booking): Promise<boolean> => {
  const { getAllRoomIdsFromBooking } = await import('../utils/bookingRoomUtils');
  const roomIds = getAllRoomIdsFromBooking(updatedBooking);
  
  // Check room availability for all rooms (excluding this booking)
  for (const roomId of roomIds) {
    const isAvailable = await checkRoomAvailability(
      roomId, 
      updatedBooking.checkIn, 
      updatedBooking.checkOut,
      updatedBooking.id
    );
    
    if (!isAvailable) {
      throw new Error(`Room ${roomId} is not available for the selected dates due to another booking`);
    }
  }
  
  // Get the original booking to compare status changes
  const currentBookings = await getAllBookings();
  const oldBooking = currentBookings.find(b => b.id === updatedBooking.id);
  const oldStatus = oldBooking?.status;
  
  // Try to update in Supabase
  await updateBookingInSupabase(updatedBooking);
  
  // Always update local storage as fallback
  updateBookingInLocalStorage(updatedBooking);
  
  // Update room status based on booking status changes
  updateRoomStatusFromBooking(updatedBooking, oldStatus);
  
  return true;
};

// Delete a booking
export const deleteBooking = async (id: string): Promise<boolean> => {
  // Get the booking before deletion to handle room status changes
  const currentBookings = await getAllBookings();
  const bookingToDelete = currentBookings.find(b => b.id === id);
  
  // Try to delete from Supabase first
  await deleteBookingFromSupabase(id);
  
  // Always update local storage as fallback
  const result = deleteBookingFromLocalStorage(id);
  
  // Update room status if needed
  if (bookingToDelete && bookingToDelete.status === 'checked_in') {
    // Handle multiple rooms if needed
    const { getAllRoomIdsFromBooking } = await import('../utils/bookingRoomUtils');
    const roomIds = getAllRoomIdsFromBooking(bookingToDelete);
    
    roomIds.forEach(roomId => {
      updateRoomStatusFromBooking({
        ...bookingToDelete, 
        roomId,
        status: 'cancelled' // Temporarily change status to trigger room update
      }, 'checked_in');
    });
  }
  
  return result;
};

// Make sure to add a call to sync room statuses when the bookings module is loaded
// This ensures that room statuses are correct when the app starts
syncRoomStatusesWithBookings();

// Re-export needed functions from bookingUtils
export { getBookingsForRoom, getRecentBookings } from './bookingUtils';
