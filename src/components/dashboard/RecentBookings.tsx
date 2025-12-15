
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Booking, Room } from "@/data/types";
import { UserRound } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface RecentBookingsProps {
  bookings: Booking[];
  getRoomById: (id: string) => Room | undefined;
  loading?: boolean;
}

const RecentBookings = ({ bookings, getRoomById, loading = false }: RecentBookingsProps) => {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Bookings</CardTitle>
        <CardDescription>Latest bookings across all properties</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-6">
            <p className="text-muted-foreground">Loading bookings...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.length > 0 ? (
              bookings.map(booking => {
                const room = getRoomById(booking.roomId);
                return (
                  <div key={booking.id} className="flex flex-col md:flex-row gap-4 md:items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{booking.guestName}</h3>
                        <Badge variant={
                          booking.status === 'confirmed_adv_paid' || booking.status === 'confirmed_adv_unpaid' ? 'outline' :
                          booking.status === 'checked_in' ? 'secondary' :
                          booking.status === 'checked-out' ? 'default' : 'destructive'
                        }>
                          {getStatusDisplayText(booking.status)}
                        </Badge>
                        
                        {/* Show creator info */}
                        {booking.createdBy && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center text-xs text-muted-foreground gap-1">
                                  <UserRound className="h-3 w-3" />
                                  <span>{booking.createdBy}</span>
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Created by {booking.createdBy}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {room?.name} · {format(booking.checkIn, "MMM d")} - {format(booking.checkOut, "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="flex flex-col md:flex-row gap-2 md:items-center">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Total:</span> ₹{booking.totalAmount}
                      </div>
                      <div className="text-sm md:ml-4">
                        <span className="text-muted-foreground">Paid:</span> ₹{booking.advanceAmount}
                      </div>
                      <div className="text-sm md:ml-4">
                        <span className="text-muted-foreground">Balance:</span> ₹{booking.balanceAmount}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-muted-foreground">
                No recent bookings found
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentBookings;
