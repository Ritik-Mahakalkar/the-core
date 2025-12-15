
import { Room, Booking } from './types';
import { getAllBookings } from './bookingService';
import { getAllRooms } from './roomService';
import { getRoomById } from './roomFinder';

// Helper function to update room status
export const updateRoomStatus = (room: Room, status: 'available' | 'occupied' | 'maintenance'): void => {
  if (room && room.status !== status) {
    const updatedRoom = {
      ...room,
      status
    };
    
    // Import using ES modules instead of require
    import('./roomService').then(({ updateRoom }) => {
      updateRoom(updatedRoom);
      console.log(`Room ${room.name} status updated to ${status}`);
    }).catch(error => {
      console.error("Error importing roomService:", error);
    });
  }
};

// Helper function to synchronize room statuses with active bookings
export const syncRoomStatusesWithBookings = async (): Promise<void> => {
  try {
    const allBookings = await getAllBookings();
    const allRooms = getAllRooms();
    
    // First, reset all occupied rooms to available
    allRooms.forEach(room => {
      if (room.status === 'occupied') {
        updateRoomStatus(room, 'available');
      }
    });
    
    // Then mark rooms as occupied based on active checked_in bookings
    const activeBookings = allBookings.filter(booking => booking.status === 'checked_in');
    
    activeBookings.forEach(booking => {
      // Handle both single room and multiple rooms bookings
      const roomIdsToUpdate = booking.roomIds && booking.roomIds.length > 0 
        ? booking.roomIds 
        : [booking.roomId];
      
      roomIdsToUpdate.forEach(roomId => {
        const room = getRoomById(roomId);
        if (room) {
          updateRoomStatus(room, 'occupied');
        }
      });
    });
  } catch (error) {
    console.error('Error syncing room statuses:', error);
  }
};
