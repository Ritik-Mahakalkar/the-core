import { useState, useEffect } from 'react';
import { 
  getDashboardStats, 
  getRecentBookings, 
  getAllBookings,
  getAllRooms,
  syncRoomStatusesWithBookings,
  DashboardStats,
  Booking,
  Room,
  updateBooking,
  initializeLocalStorage,
  getRoomById
} from '@/data';
import { useToast } from '@/hooks/use-toast';
import { setupDatabase } from '@/utils/setupDatabase';
import { startOfDay, isToday, isPast } from 'date-fns';

export const useDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    upcomingCheckIns: 0,
    upcomingCheckOuts: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    pendingEnquiries: 0
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [rooms, setRooms] = useState(getAllRooms());
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbInitialized, setDbInitialized] = useState(false);
  const { toast } = useToast();

  // Function to refresh all dashboard data
  const refreshData = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Initialize database tables
  useEffect(() => {
    const initDb = async () => {
      try {
        const result = await setupDatabase();
        if (result) {
          setDbInitialized(true);
          toast({
            title: "Database Connection",
            description: "Successfully connected to Supabase database",
          });
        }
      } catch (error) {
        console.error("Error setting up database:", error);
        toast({
          title: "Database Error",
          description: "Failed to set up database tables. Using local storage instead.",
          variant: "destructive"
        });
      }
    };
    
    initDb();
  }, [toast]);

  // Function to automatically update booking statuses based on dates
  const updateBookingStatuses = async () => {
    try {
      const today = startOfDay(new Date());
      const allBookings = await getAllBookings();
      console.log("All bookings:", allBookings.length);
      
      const checkedInRoomIds = allBookings
        .filter(booking => booking.status === 'checked_in')
        .map(booking => booking.roomId);
      console.log("Checked-in room IDs:", checkedInRoomIds);
      
      let statusChanged = false;
      
      for (const booking of allBookings) {
        const checkInDate = startOfDay(new Date(booking.checkIn));
        const checkOutDate = startOfDay(new Date(booking.checkOut));
        
        // Handle automatic check-in
        if (isToday(checkInDate) && 
            (booking.status === 'confirmed_adv_paid' || booking.status === 'confirmed_adv_unpaid' || booking.status === 'confirmed')) {
          console.log(`Auto-updating booking ${booking.id} to checked_in`);
          await updateBooking({
            ...booking,
            status: 'checked_in'
          });
          statusChanged = true;
        }
        
        // Handle automatic check-out
        if (isPast(checkOutDate) && !isToday(checkOutDate) && booking.status === 'checked_in') {
          console.log(`Auto-updating booking ${booking.id} to checked-out`);
          await updateBooking({
            ...booking,
            status: 'checked-out'
          });
          statusChanged = true;
        }
      }
      
      if (statusChanged) {
        // If any status changed, sync room statuses and refresh data
        await syncRoomStatusesWithBookings();
        setRooms(getAllRooms());
        refreshData();
      }
    } catch (error) {
      console.error("Error updating booking statuses:", error);
    }
  };

  useEffect(() => {
    // Initialize data if needed
    initializeLocalStorage();
    
    // Sync room statuses with bookings to fix any inconsistencies
    const syncData = async () => {
      await syncRoomStatusesWithBookings();
      // Update rooms after sync
      setRooms(getAllRooms());
    };
    syncData();
    
    // First update booking statuses automatically
    updateBookingStatuses();
    
    // Get fresh data
    const fetchData = async () => {
      setLoading(true);
      try {
        const fetchedAllBookings = await getAllBookings();
        setAllBookings(fetchedAllBookings);
        
        const fetchedStats = await getDashboardStats();
        setStats(fetchedStats);
        
        const fetchedRecentBookings = await getRecentBookings(5);
        setRecentBookings(fetchedRecentBookings);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();

    // Set up interval to refresh data less frequently (every 30 seconds instead of 5)
    // This helps prevent the flashing issue while still keeping data fresh
    const intervalId = setInterval(() => {
      updateBookingStatuses(); // Check for status updates regularly
      
      // Only refresh the display data every 30 seconds
      const fetchDisplayData = async () => {
        try {
          const fetchedAllBookings = await getAllBookings();
          setAllBookings(fetchedAllBookings);
          
          const fetchedStats = await getDashboardStats();
          setStats(fetchedStats);
          
          const fetchedRecentBookings = await getRecentBookings(5);
          setRecentBookings(fetchedRecentBookings);
        } catch (error) {
          console.error("Error refreshing dashboard data:", error);
        }
      };
      
      fetchDisplayData();
    }, 30000); // Changed from 5000 to 30000 (30 seconds)
    
    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, [refreshTrigger]);

  return {
    activeTab,
    setActiveTab,
    stats,
    recentBookings,
    loading,
    rooms,
    allBookings,
    refreshData
  };
};
