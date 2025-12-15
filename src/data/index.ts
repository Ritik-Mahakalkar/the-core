
import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';
import { generateRooms } from './mockDataGenerator';
import { generateUsers } from './mockDataGenerator';
import { generateBookings } from './mockDataGenerator';

export * from './types';
export * from './roomService';
export * from './bookingService';
export * from './userService';
export * from './statsService';
export * from './settingsService';
export * from './storageUtils';
export * from './paymentService';
export * from './bookingUtils';

// Re-export room utils
export { 
  getRoomById,
  checkRoomAvailability,
  syncRoomStatusesWithBookings,
  updateRoomStatus,
  getRoomsByStatus
} from './roomUtils';

// Initialize local storage with mock data
export const initializeLocalStorage = () => {
  const isFirstRun = !getFromLocalStorage('appInitialized');
  const existingRooms = getFromLocalStorage('rooms') || [];
  
  // Check if new room types exist, add them if not
  const hasLuxurySuite = existingRooms.some((r: any) => r.type === 'luxury_suite');
  const hasDormitory = existingRooms.some((r: any) => r.type === 'dormitory');
  
  if (isFirstRun || !existingRooms.length) {
    saveToLocalStorage('rooms', generateRooms());
  } else if (!hasLuxurySuite || !hasDormitory) {
    // Add new room types to existing rooms
    const newRooms = generateRooms();
    const luxurySuite = newRooms.find((r: any) => r.type === 'luxury_suite');
    const dormitory = newRooms.find((r: any) => r.type === 'dormitory');
    const updatedRooms = [...existingRooms];
    if (!hasLuxurySuite && luxurySuite) updatedRooms.push(luxurySuite);
    if (!hasDormitory && dormitory) updatedRooms.push(dormitory);
    saveToLocalStorage('rooms', updatedRooms);
  }
  
  if (isFirstRun || !getFromLocalStorage('bookings')) {
    saveToLocalStorage('bookings', generateBookings());
  }
  
  if (isFirstRun || !getFromLocalStorage('users')) {
    saveToLocalStorage('users', generateUsers());
  }
  
  if (isFirstRun || !getFromLocalStorage('payments')) {
    saveToLocalStorage('payments', []);
  }
  
  saveToLocalStorage('appInitialized', true);
};
