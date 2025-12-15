
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Booking, getAllBookings, getRoomById } from '@/data';
import { memo, useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";

interface CalendarDayProps {
  date: Date;
  displayMonth: Date;
  className?: string;
}

const CalendarDay = ({ date, displayMonth, className }: CalendarDayProps) => {
  const [bookingsForDate, setBookingsForDate] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const bookings = await getAllBookings();
        const filtered = bookings.filter(booking => {
          const checkIn = new Date(booking.checkIn);
          const checkOut = new Date(booking.checkOut);
          return date >= checkIn && date <= checkOut;
        });
        setBookingsForDate(filtered);
      } catch (error) {
        console.error("Error fetching bookings for calendar:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookings();
  }, [date]);
  
  const isOutsideCurrentMonth = 
    date.getMonth() !== displayMonth.getMonth();
  
  const handleBookingClick = (bookingId: string) => {
    navigate("/bookings", { state: { viewBookingId: bookingId } });
  };
  
  // Function to determine if a date is a checkout date for a booking
  const isCheckoutDate = (booking: Booking): boolean => {
    const checkOutDate = new Date(booking.checkOut);
    return (
      date.getDate() === checkOutDate.getDate() &&
      date.getMonth() === checkOutDate.getMonth() &&
      date.getFullYear() === checkOutDate.getFullYear()
    );
  };
  
  return (
    <div
      className={cn(
        "h-24 border-t p-1",
        isOutsideCurrentMonth && "bg-muted/30 text-muted-foreground",
        className
      )}
    >
      <time
        dateTime={format(date, "yyyy-MM-dd")}
        className="flex h-6 w-6 items-center justify-center rounded-full text-xs"
      >
        {format(date, "d")}
      </time>
      {loading ? (
        <div className="mt-1 text-xs text-muted-foreground">Loading...</div>
      ) : (
        <div className="mt-1 space-y-1 overflow-y-auto max-h-16">
          {bookingsForDate.map((booking) => {
            const room = getRoomById(booking.roomId);
            const isCheckout = isCheckoutDate(booking);
            
            // Use grey color for checkout dates, otherwise use the room's color
            const colorClasses = isCheckout 
              ? 'bg-gray-200 text-gray-700' 
              : getColorForRoom(room?.id || '');
            
            return (
              <Tooltip key={booking.id}>
                <TooltipTrigger asChild>
                  <div
                    className={`text-xs ${colorClasses} rounded-sm px-1 truncate cursor-pointer`}
                    onClick={() => handleBookingClick(booking.id)}
                  >
                    {room?.name || 'Unknown Tent'}
                    {isCheckout && ' (Checkout)'}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-sm">
                    <p className="font-medium">{booking.guestName}</p>
                    <p>{room?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d")}
                    </p>
                    <p className="text-xs">₹{booking.totalAmount}</p>
                    <p className="text-xs">Guests: {booking.paxCount}</p>
                    <p className="text-xs capitalize">Food: {booking.foodPreference}</p>
                    {booking.balanceAmount > 0 && (
                      <p className="text-xs text-red-500">Pending: ₹{booking.balanceAmount}</p>
                    )}
                    {isCheckout && <p className="text-xs font-medium">Checkout day!</p>}
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Update coloring function to use room ID for consistent colors
const getColorForRoom = (roomId: string): string => {
  // Create a simple hash of the room ID to get a consistent color
  const hash = roomId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colorOptions = [
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800',
    'bg-purple-100 text-purple-800',
    'bg-amber-100 text-amber-800',
    'bg-rose-100 text-rose-800',
    'bg-cyan-100 text-cyan-800',
  ];
  
  return colorOptions[hash % colorOptions.length] || 'bg-gray-100 text-gray-800';
};

export default memo(CalendarDay);
