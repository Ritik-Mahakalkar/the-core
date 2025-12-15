
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogIn, LogOut, MessageCircle, AlertCircle } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { Booking, Room } from "@/data/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

interface TodayActivitiesProps {
  bookings: Booking[];
  getRoomById: (id: string) => Room | undefined;
  loading?: boolean;
}

const TodayActivities = ({ bookings, getRoomById, loading = false }: TodayActivitiesProps) => {
  const navigate = useNavigate();
  const today = new Date();
  
  // Filter bookings for today's activities using useMemo to prevent unnecessary recalculations
  const todayActivities = useMemo(() => {
    if (!bookings || bookings.length === 0) return [];
    
    return bookings.filter(booking => {
      const checkInDate = new Date(booking.checkIn);
      const checkOutDate = new Date(booking.checkOut);
      
      return (
        // Check-ins for today (confirmed bookings)
        (isSameDay(checkInDate, today) && 
          (booking.status === 'confirmed_adv_paid' || booking.status === 'confirmed_adv_unpaid' || booking.status === 'confirmed')) ||
        // Check-outs for today (checked-in status)
        (isSameDay(checkOutDate, today) && booking.status === 'checked_in') ||
        // Enquiries that haven't been confirmed yet
        (booking.status === 'enquiry')
      );
    }).slice(0, 6); // Show more activities
  }, [bookings, today]);

  const handleActivityClick = (bookingId: string) => {
    navigate("/bookings", { state: { viewBookingId: bookingId } });
  };

  const getStatusDisplayText = (status: string) => {
    switch (status) {
      case 'confirmed_adv_paid':
        return 'Confirmed Adv. Paid';
      case 'confirmed_adv_unpaid':
        return 'Confirmed Adv. Unpaid';
      default:
        return status.replace('_', ' ');
    }
  };

  // Function to get activity icon and style based on booking status
  const getActivityIconAndStyle = (booking: Booking) => {
    const checkInDate = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);
    const isCheckIn = isSameDay(checkInDate, today);
    const isCheckOut = isSameDay(checkOutDate, today);
    const isEnquiry = booking.status === 'enquiry';
    
    if (isEnquiry) {
      return {
        icon: <MessageCircle className="h-4 w-4 text-purple-500" />,
        bgColor: "bg-purple-100",
        label: "Enquiry"
      };
    } else if (isCheckIn) {
      return {
        icon: <LogIn className="h-4 w-4 text-green-500" />,
        bgColor: "bg-green-100",
        label: "Check-in"
      };
    } else {
      return {
        icon: <LogOut className="h-4 w-4 text-red-500" />,
        bgColor: "bg-red-100",
        label: "Check-out"
      };
    }
  };

  console.log("Today Activities count:", todayActivities.length);

  return (
    <Card className="md:col-span-5">
      <CardHeader>
        <CardTitle>Today's Activities</CardTitle>
        <CardDescription>Check-ins, check-outs, and enquiries</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-6">
            <p className="text-muted-foreground">Loading activities...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {todayActivities.length > 0 ? (
              todayActivities.map(booking => {
                const room = getRoomById(booking.roomId);
                const { icon, bgColor, label } = getActivityIconAndStyle(booking);
                const isEnquiry = booking.status === 'enquiry';
                
                return (
                  <Tooltip key={booking.id}>
                    <TooltipTrigger asChild>
                      <div 
                        onClick={() => handleActivityClick(booking.id)}
                        className={`flex items-start justify-between border-b pb-3 last:border-0 last:pb-0 cursor-pointer hover:bg-muted/20 p-2 rounded-md transition-colors ${isEnquiry ? 'bg-red-50' : ''}`}
                      >
                        <div className="flex gap-3">
                          <div className={`p-2 rounded-full ${bgColor}`}>
                            {icon}
                          </div>
                          <div>
                            <p className="font-medium">{booking.guestName}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-muted-foreground">
                                {isEnquiry ? "Enquiry" : room?.name} · {label}
                              </p>
                              {isEnquiry && (
                                <Badge variant="outline" className="text-xs px-1 py-0 bg-red-50 text-red-500 border-red-200">Pending Confirmation</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {isEnquiry ? 
                            format(new Date(booking.createdAt), "MMM d") : 
                            format(
                              isEnquiry || label === "Check-in" ? 
                                booking.checkIn : booking.checkOut, 
                              "h:mm a"
                            )
                          }
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="space-y-1 p-1">
                        <p className="font-semibold">{booking.guestName}</p>
                        <p className="text-xs">{room?.name || 'Unknown Room'}</p>
                        <p className="text-xs">
                          {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d")}
                        </p>
                        <p className="text-xs">₹{booking.totalAmount} ({booking.advanceAmount} paid)</p>
                        <p className="text-xs capitalize">Status: {getStatusDisplayText(booking.status)}</p>
                        {booking.balanceAmount > 0 && (
                          <p className="text-xs text-red-500">Pending: ₹{booking.balanceAmount}</p>
                        )}
                        {isEnquiry && (
                          <p className="text-xs font-medium text-red-600">Waiting for confirmation!</p>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })
            ) : (
              <div className="text-center text-muted-foreground py-6">
                No activities scheduled for today
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TodayActivities;
