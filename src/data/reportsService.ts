import { getAllBookings } from './bookingService';
import { getAllRooms } from './roomService';
import { Booking, Room } from './types';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval } from 'date-fns';

export interface OccupancyData {
  date: string;
  occupancy: number;
  occupied: number;
  total: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export interface BookingStatusData {
  status: string;
  count: number;
  fill: string;
}

export interface RoomTypeData {
  type: string;
  bookings: number;
  revenue: number;
}

const statusColors: Record<string, string> = {
  enquiry: 'hsl(45, 93%, 47%)',
  confirmed: 'hsl(200, 100%, 30%)',
  confirmed_adv_paid: 'hsl(175, 78%, 33%)',
  confirmed_adv_unpaid: 'hsl(200, 100%, 50%)',
  checked_in: 'hsl(142, 76%, 36%)',
  'checked-out': 'hsl(215, 16%, 47%)',
  cancelled: 'hsl(0, 84%, 60%)'
};

export const getOccupancyData = async (days: number = 30): Promise<OccupancyData[]> => {
  const bookings = await getAllBookings();
  const rooms = getAllRooms();
  const totalRooms = rooms.length;
  
  const data: OccupancyData[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(today, i);
    const occupiedRooms = bookings.filter(booking => {
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      const isOccupied = isWithinInterval(date, { start: checkIn, end: checkOut }) ||
                         isSameDay(date, checkIn);
      const isActive = booking.status === 'checked_in' || 
                       booking.status === 'confirmed' || 
                       booking.status === 'confirmed_adv_paid';
      return isOccupied && isActive;
    }).length;
    
    data.push({
      date: format(date, 'MMM dd'),
      occupancy: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      occupied: occupiedRooms,
      total: totalRooms
    });
  }
  
  return data;
};

export const getRevenueData = async (days: number = 30): Promise<RevenueData[]> => {
  const bookings = await getAllBookings();
  const data: RevenueData[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(today, i);
    const dayBookings = bookings.filter(booking => 
      isSameDay(new Date(booking.createdAt), date) && 
      booking.status !== 'cancelled'
    );
    
    const dayRevenue = dayBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    
    data.push({
      date: format(date, 'MMM dd'),
      revenue: dayRevenue,
      bookings: dayBookings.length
    });
  }
  
  return data;
};

export const getBookingStatusDistribution = async (): Promise<BookingStatusData[]> => {
  const bookings = await getAllBookings();
  const statusCount: Record<string, number> = {};
  
  bookings.forEach(booking => {
    statusCount[booking.status] = (statusCount[booking.status] || 0) + 1;
  });
  
  return Object.entries(statusCount).map(([status, count]) => ({
    status: status.replace(/_/g, ' ').replace(/-/g, ' '),
    count,
    fill: statusColors[status] || 'hsl(215, 16%, 47%)'
  }));
};

export const getRoomTypeAnalytics = async (): Promise<RoomTypeData[]> => {
  const bookings = await getAllBookings();
  const rooms = getAllRooms();
  
  const roomMap = new Map(rooms.map(r => [r.id, r]));
  const typeData: Record<string, { bookings: number; revenue: number }> = {};
  
  bookings.forEach(booking => {
    if (booking.status === 'cancelled') return;
    
    const room = roomMap.get(booking.roomId);
    if (room) {
      const type = room.type;
      if (!typeData[type]) {
        typeData[type] = { bookings: 0, revenue: 0 };
      }
      typeData[type].bookings++;
      typeData[type].revenue += booking.totalAmount;
    }
  });
  
  return Object.entries(typeData).map(([type, data]) => ({
    type: type.replace(/_/g, ' '),
    ...data
  }));
};

export const getMonthlyStats = async () => {
  const bookings = await getAllBookings();
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  
  const monthBookings = bookings.filter(b => {
    const createdAt = new Date(b.createdAt);
    return isWithinInterval(createdAt, { start: monthStart, end: monthEnd });
  });
  
  const activeBookings = monthBookings.filter(b => b.status !== 'cancelled');
  
  return {
    totalBookings: monthBookings.length,
    totalRevenue: activeBookings.reduce((sum, b) => sum + b.totalAmount, 0),
    averageBookingValue: activeBookings.length > 0 
      ? Math.round(activeBookings.reduce((sum, b) => sum + b.totalAmount, 0) / activeBookings.length)
      : 0,
    cancellationRate: monthBookings.length > 0
      ? Math.round((monthBookings.filter(b => b.status === 'cancelled').length / monthBookings.length) * 100)
      : 0
  };
};
