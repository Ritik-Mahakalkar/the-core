
import { useState, useEffect } from 'react';
import { Booking, getAllBookings, deleteBooking as deleteBookingFromData } from '@/data';
import { useToast } from "@/hooks/use-toast";
import { format } from 'date-fns';

export const useBookings = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState<Booking['status'] | 'all'>('all');
  const [date, setDate] = useState<Date>();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isNewBookingDialogOpen, setIsNewBookingDialogOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);
  const { toast } = useToast();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await getAllBookings();
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast({
        title: "Error",
        description: "Failed to fetch bookings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.guestEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (booking.createdBy && booking.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = status === 'all' || booking.status === status;
    
    let matchesDate = true;
    if (date) {
      const dateString = format(date, 'yyyy-MM-dd');
      const checkInString = format(new Date(booking.checkIn), 'yyyy-MM-dd');
      const checkOutString = format(new Date(booking.checkOut), 'yyyy-MM-dd');
      matchesDate = dateString === checkInString || dateString === checkOutString;
    }
    
    const matchesRoom = selectedRoomId ? booking.roomId === selectedRoomId : true;
    
    return matchesSearch && matchesStatus && matchesDate && matchesRoom;
  });

  const handleDeleteBooking = async (id: string) => {
    try {
      await deleteBookingFromData(id);
      await fetchBookings();
      toast({
        title: "Booking deleted",
        description: "The booking and related payments have been successfully deleted.",
      });
    } catch (error) {
      console.error("Error deleting booking:", error);
      toast({
        title: "Error",
        description: "Failed to delete booking. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleViewBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsViewDialogOpen(true);
  };

  const handleEditBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsEditDialogOpen(true);
  };

  const handleSaveBooking = async () => {
    setIsEditDialogOpen(false);
    await fetchBookings();
    toast({
      title: "Booking updated",
      description: "The booking has been successfully updated.",
    });
  };

  const handleNewBooking = () => {
    setIsNewBookingDialogOpen(true);
  };

  const handleCreateBooking = async () => {
    setIsNewBookingDialogOpen(false);
    await fetchBookings();
    toast({
      title: "Booking created",
      description: "The booking has been successfully created.",
    });
  };

  const handleExportBookings = () => {
    toast({
      title: "Export started",
      description: "Your bookings export will be ready shortly.",
    });
  };
  
  const handleClearFilters = () => {
    setSearchTerm('');
    setStatus('all');
    setDate(undefined);
    setSelectedRoomId(undefined);
  };

  return {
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
  };
};
