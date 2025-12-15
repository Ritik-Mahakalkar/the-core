
import { useLocation } from 'react-router-dom';
import { useAuth } from "@/contexts/AuthContext";
import { useBookings } from './useBookings';

// Import the components
import BookingsHeader from './BookingsHeader';
import BookingFilters from '@/components/bookings/BookingFilters';
import BookingList from '@/components/bookings/BookingList';
import ViewBookingDialog from '@/components/bookings/ViewBookingDialog';
import EditBookingDialog from '@/components/bookings/EditBookingDialog';
import NewBookingDialog from '@/components/bookings/NewBookingDialog';
import { useEffect } from 'react';

const BookingsPage = () => {
  const location = useLocation();
  const locationState = location.state as { selectedRoomId?: string; createBooking?: boolean } | null;
  const { currentUser } = useAuth();
  
  const {
    searchTerm,
    setSearchTerm,
    status,
    setStatus,
    date,
    setDate,
    loading,
    filteredBookings,
    selectedBooking,
    isViewDialogOpen,
    setIsViewDialogOpen,
    isEditDialogOpen,
    setIsEditDialogOpen,
    isNewBookingDialogOpen,
    setIsNewBookingDialogOpen,
    selectedRoomId,
    setSelectedRoomId,
    handleDeleteBooking,
    handleViewBooking,
    handleEditBooking,
    handleSaveBooking,
    handleNewBooking,
    handleCreateBooking,
    handleExportBookings,
    handleClearFilters,
  } = useBookings();

  // Set initial room ID from location state
  useEffect(() => {
    if (locationState?.selectedRoomId) {
      setSelectedRoomId(locationState.selectedRoomId);
    }
  }, [locationState?.selectedRoomId, setSelectedRoomId]);
  
  // Open new booking dialog if createBooking is true
  useEffect(() => {
    if (locationState?.createBooking) {
      setIsNewBookingDialogOpen(true);
    }
  }, [locationState, setIsNewBookingDialogOpen]);

  return (
    <div className="space-y-6">
      <BookingsHeader onNewBooking={handleNewBooking} />

      <BookingFilters 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        status={status}
        setStatus={setStatus}
        date={date}
        setDate={setDate}
        selectedRoomId={selectedRoomId}
        onClearFilters={handleClearFilters}
      />

      {loading ? (
        <div className="flex justify-center p-8">
          <p>Loading bookings...</p>
        </div>
      ) : (
        <BookingList 
          bookings={filteredBookings}
          selectedRoomId={selectedRoomId}
          onDelete={handleDeleteBooking}
          onView={handleViewBooking}
          onEdit={handleEditBooking}
          onExport={handleExportBookings}
        />
      )}

      <ViewBookingDialog 
        booking={selectedBooking}
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        onEdit={handleEditBooking}
      />

      <EditBookingDialog 
        booking={selectedBooking}
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSave={handleSaveBooking}
      />

      <NewBookingDialog 
        isOpen={isNewBookingDialogOpen}
        onOpenChange={setIsNewBookingDialogOpen}
        onSave={handleCreateBooking}
        selectedRoomId={selectedRoomId}
        createdByUserId={currentUser?.id}
        createdByUserName={currentUser?.name}
      />
    </div>
  );
};

export default BookingsPage;
