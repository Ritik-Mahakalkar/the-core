
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { initializeLocalStorage } from '@/data';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import DashboardTabs from '@/components/dashboard/DashboardTabs';
import CheckoutAlerts from '@/components/dashboard/CheckoutAlerts';
import InventoryAlerts from '@/components/dashboard/InventoryAlerts';
import { useDashboard } from '@/hooks/useDashboard';
import { useAuth } from '@/contexts/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    activeTab,
    setActiveTab,
    stats,
    recentBookings,
    loading,
    rooms,
    allBookings
  } = useDashboard();
  
  // Initialize local storage on component mount
  useEffect(() => {
    initializeLocalStorage();
  }, []);
  
  const handleNewBooking = () => {
    navigate('/bookings', { state: { openNewBookingDialog: true } });
  };

  const handleViewBooking = (bookingId: string) => {
    navigate('/bookings', { state: { viewBookingId: bookingId } });
  };

  return (
    <div className="space-y-6 max-w-full">
      <DashboardHeader onNewBooking={handleNewBooking} />
      <CheckoutAlerts onViewBooking={handleViewBooking} />
      {currentUser?.role !== 'staff' && <InventoryAlerts />}
      <DashboardTabs 
        stats={stats} 
        recentBookings={recentBookings} 
        onTabChange={setActiveTab}
        loading={loading}
        rooms={rooms}
        bookings={allBookings}
      />
    </div>
  );
};

export default Dashboard;
