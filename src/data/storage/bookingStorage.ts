
import { Booking } from '../types';
import { saveToLocalStorage, getFromLocalStorage } from '../storageUtils';

// Helper function to get bookings from local storage
export const getBookingsFromLocalStorage = (): Booking[] => {
  const storedBookings = getFromLocalStorage('bookings');
  if (storedBookings && storedBookings.length > 0) {
    // Convert string dates back to Date objects
    return storedBookings.map((booking: any) => ({
      ...booking,
      checkIn: new Date(booking.checkIn),
      checkOut: new Date(booking.checkOut),
      createdAt: new Date(booking.createdAt),
      // Set default values for new fields if they don't exist in stored data
      paxCount: booking.paxCount || 2,
      extraBeds: booking.extraBeds || 0,
      foodPreference: booking.foodPreference || 'veg',
      createdBy: booking.createdBy || undefined,
      // Convert old status values to new ones if needed
      status: convertOldStatusToNew(booking.status)
    }));
  }
  return [];
};

// Helper function to convert old status values to new ones
const convertOldStatusToNew = (status: string): string => {
  switch (status) {
    case 'confirmed_paid':
      return 'confirmed_adv_paid';
    case 'confirmed_unpaid':
      return 'confirmed_adv_unpaid';
    default:
      return status;
  }
};

// Save bookings to local storage
export const saveBookingsToLocalStorage = (bookings: Booking[]): boolean => {
  return saveToLocalStorage('bookings', bookings);
};

// Add booking to local storage
export const addBookingToLocalStorage = (booking: Booking): boolean => {
  const currentBookings = getBookingsFromLocalStorage();
  const updatedBookings = [...currentBookings, booking];
  return saveBookingsToLocalStorage(updatedBookings);
};

// Update booking in local storage
export const updateBookingInLocalStorage = (updatedBooking: Booking): boolean => {
  const currentBookings = getBookingsFromLocalStorage();
  const updatedBookings = currentBookings.map(booking => 
    booking.id === updatedBooking.id ? updatedBooking : booking
  );
  return saveBookingsToLocalStorage(updatedBookings);
};

// Delete booking from local storage
export const deleteBookingFromLocalStorage = (id: string): boolean => {
  const currentBookings = getBookingsFromLocalStorage();
  const updatedBookings = currentBookings.filter(booking => booking.id !== id);
  return saveBookingsToLocalStorage(updatedBookings);
};
