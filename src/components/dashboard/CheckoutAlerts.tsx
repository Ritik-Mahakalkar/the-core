
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, AlertTriangle, CreditCard } from "lucide-react";
import { format, differenceInHours, startOfToday, endOfToday } from "date-fns";
import { formatInTimeZone } from 'date-fns-tz';
import { Booking, Room, getAllBookings, getRoomById } from '@/data';
import { useNavigate } from 'react-router-dom';
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface CheckoutAlertsProps {
  onViewBooking: (bookingId: string) => void;
}

const CheckoutAlerts = ({ onViewBooking }: CheckoutAlertsProps) => {
  const [upcomingCheckouts, setUpcomingCheckouts] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Get the checkout time (e.g., "11:00")
  const checkoutTime = "11:00";
  
  useEffect(() => {
    const fetchCheckouts = async () => {
      try {
        const allBookings = await getAllBookings();
        const today = new Date();
        
        // Get today's date in the local timezone (India/Kolkata)
        const kolkataToday = formatInTimeZone(today, 'Asia/Kolkata', 'yyyy-MM-dd');
        console.log("Kolkata today date:", kolkataToday);
        
        // Find bookings that are checking out today and with status checked_in
        const checkingOutToday = allBookings.filter(booking => {
          // Convert booking checkout date to local timezone string for comparison
          const checkOutDate = formatInTimeZone(new Date(booking.checkOut), 'Asia/Kolkata', 'yyyy-MM-dd');
          console.log(`Booking ID: ${booking.id}, Status: ${booking.status}, Checkout date: ${checkOutDate}, Is Today: ${checkOutDate === kolkataToday}`);
          return checkOutDate === kolkataToday && booking.status === 'checked_in';
        });
        
        console.log("Checkouts today count:", checkingOutToday.length);
        setUpcomingCheckouts(checkingOutToday);
      } catch (error) {
        console.error("Error fetching checkout alerts:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCheckouts();
    
    // Set up timer to refresh every 5 minutes
    const intervalId = setInterval(fetchCheckouts, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);
  
  // When there are upcoming checkouts and balance amount > 0, show a toast notification
  useEffect(() => {
    if (upcomingCheckouts.length > 0) {
      const pendingPayments = upcomingCheckouts.filter(booking => booking.balanceAmount > 0);
      
      if (pendingPayments.length > 0) {
        toast({
          title: "Pending Checkout Payments",
          description: `${pendingPayments.length} guests checking out today have pending payments`,
          duration: 10000,
        });
      }
    }
  }, [upcomingCheckouts, toast]);
  
  // Calculate if checkout is less than 5 hours away
  const isCheckoutSoon = (checkOut: Date): boolean => {
    const now = new Date();
    const checkOutTime = new Date(checkOut);
    
    // Parse checkout time (11:00) and set it to the checkout date
    const [hours, minutes] = checkoutTime.split(':').map(Number);
    checkOutTime.setHours(hours, minutes, 0, 0);
    
    const hoursLeft = differenceInHours(checkOutTime, now);
    return hoursLeft <= 5 && hoursLeft >= 0;
  };
  
  const handleViewBooking = (bookingId: string) => {
    onViewBooking(bookingId);
  };
  
  const handleCollectPayment = (bookingId: string) => {
    navigate("/bookings", { state: { viewBookingId: bookingId, openPaymentTab: true } });
  };
  
  if (loading) {
    return <div className="text-center p-4">Loading checkout information...</div>;
  }
  
  if (upcomingCheckouts.length === 0) {
    return null; // Don't show anything if no checkouts
  }
  
  return (
    <Card className="mb-4 border-amber-200 shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Today's Checkouts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {upcomingCheckouts.map(booking => {
            const room = getRoomById(booking.roomId);
            const checkoutUrgent = isCheckoutSoon(booking.checkOut);
            
            return (
              <div 
                key={booking.id} 
                className={`p-3 rounded-md flex items-center justify-between ${
                  checkoutUrgent ? "bg-amber-50 border border-amber-200" : "bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="pt-1">
                    <Clock className={`h-5 w-5 ${checkoutUrgent ? "text-amber-500" : "text-gray-400"}`} />
                  </div>
                  <div>
                    <div className="font-medium">{booking.guestName}</div>
                    <div className="text-sm text-muted-foreground">
                      {room?.name} · Checkout: {formatInTimeZone(new Date(booking.checkOut), 'Asia/Kolkata', 'PP')} at {checkoutTime}
                    </div>
                    {booking.balanceAmount > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <CreditCard className="h-4 w-4 text-red-500" />
                        <span className="text-sm font-medium text-red-500">Pending: ₹{booking.balanceAmount}</span>
                      </div>
                    )}
                    {booking.createdBy && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Created by: {booking.createdBy}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {booking.balanceAmount > 0 && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleCollectPayment(booking.id)}
                    >
                      Collect Payment
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    onClick={() => handleViewBooking(booking.id)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default CheckoutAlerts;
