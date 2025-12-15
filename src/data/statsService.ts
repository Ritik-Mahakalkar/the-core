
import { getAllRooms } from './roomService';
import { getAllBookings } from './bookingService';
import { DashboardStats } from './types';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { isSameDay, isAfter, setHours, setMinutes } from 'date-fns';

// Implement a simple cache for stats to reduce unnecessary calculations
let cachedStats: { stats: DashboardStats | null, timestamp: number } = {
  stats: null,
  timestamp: 0
};

// Cache expiration time (10 seconds)
const CACHE_EXPIRATION = 10000;

// Helper function to calculate dashboard stats
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const now = Date.now();
  
  // Return cached stats if they exist and are still fresh
  if (cachedStats.stats && (now - cachedStats.timestamp) < CACHE_EXPIRATION) {
    return cachedStats.stats;
  }
  
  const rooms = getAllRooms();
  const bookings = await getAllBookings();
  const today = new Date();
  
  // Get room IDs that have checked_in bookings (handle multiple rooms per booking)
  const checkedInBookingRoomIds = bookings
    .filter(booking => booking.status === 'checked_in')
    .flatMap(booking => {
      if (booking.roomIds && booking.roomIds.length > 0) {
        return booking.roomIds;
      }
      return [booking.roomId];
    });
  
  // Count rooms based on status (considering checked_in bookings)
  const totalRooms = rooms.length;
  
  // Count rooms that are either marked as occupied in the room object 
  // OR have an active checked_in booking
  const occupiedRooms = rooms.filter(room => 
    room.status === 'occupied' || checkedInBookingRoomIds.includes(room.id)
  ).length;
  
  const maintenanceRooms = rooms.filter(room => room.status === 'maintenance').length;
  const availableRooms = totalRooms - occupiedRooms - maintenanceRooms;
  
  // Count bookings that are checked-in today and it's past 1pm IST
  const istNow = toZonedTime(new Date(), 'Asia/Kolkata');
  const ist1PM = setMinutes(setHours(toZonedTime(today, 'Asia/Kolkata'), 13), 0);
  
  const upcomingCheckIns = bookings.filter(booking => {
    const isCheckedIn = booking.status === 'checked_in';
    const isCheckInToday = isSameDay(new Date(booking.checkIn), today);
    const isPast1PM = isAfter(istNow, ist1PM);
    
    return isCheckedIn && isCheckInToday && isPast1PM;
  }).length;
  
  // Count bookings with check-out today and status of checked_in
  const upcomingCheckOuts = bookings.filter(
    booking => booking.status === 'checked_in' && 
    isSameDay(new Date(booking.checkOut), today)
  ).length;
  
  const pendingEnquiries = bookings.filter(
    booking => booking.status === 'enquiry'
  ).length;
  
  const totalRevenue = bookings
    .filter(booking => booking.status !== 'cancelled')
    .reduce((sum, booking) => sum + booking.totalAmount, 0);
  
  const pendingPayments = bookings
    .filter(booking => booking.status !== 'cancelled' && booking.status !== 'checked-out')
    .reduce((sum, booking) => sum + booking.balanceAmount, 0);
  
  const stats = {
    totalRooms,
    availableRooms,
    occupiedRooms,
    upcomingCheckIns,
    upcomingCheckOuts,
    totalRevenue,
    pendingPayments,
    pendingEnquiries
  };
  
  // Update cache
  cachedStats = {
    stats,
    timestamp: now
  };
  
  console.log("Stats calculated:", stats);
  return stats;
};
