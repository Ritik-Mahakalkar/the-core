import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, Calendar, Users, MapPin } from "lucide-react";
import { Booking, getAllBookings, getRoomById } from '@/data';
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface MonthlyBookings {
  month: string;
  bookings: Booking[];
  totalRevenue: number;
  guestCount: number;
}

const BookingArchive = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyBookings, setMonthlyBookings] = useState<MonthlyBookings[]>([]);
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});

  const fetchArchiveData = async () => {
    setLoading(true);
    try {
      const allBookings = await getAllBookings();
      const now = new Date();
      
      // Get last 2 months of completed bookings
      const pastBookings = allBookings.filter(booking => {
        const checkOut = new Date(booking.checkOut);
        const twoMonthsAgo = subMonths(now, 2);
        return checkOut < now && checkOut >= twoMonthsAgo;
      });

      // Group by month
      const monthlyData: Record<string, Booking[]> = {};
      
      pastBookings.forEach(booking => {
        const monthKey = format(new Date(booking.checkOut), 'yyyy-MM');
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = [];
        }
        monthlyData[monthKey].push(booking);
      });

      // Convert to array and calculate stats
      const monthlyArray = Object.entries(monthlyData)
        .map(([monthKey, bookings]) => ({
          month: format(new Date(monthKey + '-01'), 'MMMM yyyy'),
          bookings: bookings.sort((a, b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime()),
          totalRevenue: bookings.reduce((sum, booking) => sum + booking.totalAmount, 0),
          guestCount: bookings.reduce((sum, booking) => sum + booking.paxCount, 0)
        }))
        .sort((a, b) => new Date(b.month + ' 01').getTime() - new Date(a.month + ' 01').getTime());

      setMonthlyBookings(monthlyArray);
      
      // Open current month by default
      if (monthlyArray.length > 0) {
        setOpenMonths({ [monthlyArray[0].month]: true });
      }
    } catch (error) {
      console.error("Error fetching archive data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchiveData();
  }, []);

  const toggleMonth = (month: string) => {
    setOpenMonths(prev => ({
      ...prev,
      [month]: !prev[month]
    }));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'checked-out':
        return <Badge variant="secondary">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          Loading booking archive...
        </CardContent>
      </Card>
    );
  }

  if (monthlyBookings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Booking Archive
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 text-center text-muted-foreground">
          No completed bookings in the last 2 months.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Booking Archive (Last 2 Months)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {monthlyBookings.map((monthData) => (
          <Collapsible 
            key={monthData.month}
            open={openMonths[monthData.month]}
            onOpenChange={() => toggleMonth(monthData.month)}
          >
            <CollapsibleTrigger asChild>
              <div className="flex items-center justify-between p-4 border-b hover:bg-muted/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  {openMonths[monthData.month] ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-semibold">{monthData.month}</h3>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {monthData.guestCount} guests
                  </span>
                  <span className="font-medium">₹{monthData.totalRevenue.toLocaleString()}</span>
                  <Badge variant="outline">{monthData.bookings.length} bookings</Badge>
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-b bg-muted/20">
                <div className="grid grid-cols-12 text-sm font-medium p-3 border-b">
                  <div className="col-span-4">Guest / Room</div>
                  <div className="col-span-3">Dates</div>
                  <div className="col-span-2">Guests</div>
                  <div className="col-span-2 text-right">Amount</div>
                  <div className="col-span-1 text-right">Status</div>
                </div>
                {monthData.bookings.map((booking) => {
                  const room = getRoomById(booking.roomId);
                  return (
                    <div key={booking.id} className="grid grid-cols-12 p-3 border-b last:border-0 text-sm items-center hover:bg-muted/30">
                      <div className="col-span-4">
                        <div className="font-medium">{booking.guestName}</div>
                        <div className="text-muted-foreground text-xs flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {room?.name}
                        </div>
                      </div>
                      <div className="col-span-3 text-xs">
                        <div>{format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}</div>
                        <div className="text-muted-foreground">
                          {Math.ceil((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          {booking.paxCount}
                        </div>
                        {booking.extraBeds > 0 && (
                          <div className="text-xs text-muted-foreground">+{booking.extraBeds} extra beds</div>
                        )}
                      </div>
                      <div className="col-span-2 text-right font-medium">
                        ₹{booking.totalAmount.toLocaleString()}
                      </div>
                      <div className="col-span-1 text-right">
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
};

export default BookingArchive;