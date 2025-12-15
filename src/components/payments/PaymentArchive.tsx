import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, DollarSign, Calendar, Users } from "lucide-react";
import { Booking, getAllBookings, getRoomById } from '@/data';
import { format, subMonths } from 'date-fns';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface MonthlyPayments {
  month: string;
  bookings: Booking[];
  totalRevenue: number;
  totalAdvance: number;
  totalBalance: number;
  paidBookings: number;
  pendingBookings: number;
}

const PaymentArchive = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyPayments, setMonthlyPayments] = useState<MonthlyPayments[]>([]);
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});

  const fetchArchiveData = async () => {
    setLoading(true);
    try {
      const allBookings = await getAllBookings();
      const now = new Date();
      
      // Get last 2 months of bookings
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

      // Convert to array and calculate payment stats
      const monthlyArray = Object.entries(monthlyData)
        .map(([monthKey, bookings]) => {
          const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
          const totalAdvance = bookings.reduce((sum, booking) => sum + booking.advanceAmount, 0);
          const totalBalance = bookings.reduce((sum, booking) => sum + booking.balanceAmount, 0);
          const paidBookings = bookings.filter(booking => booking.balanceAmount === 0).length;
          const pendingBookings = bookings.filter(booking => booking.balanceAmount > 0).length;
          
          return {
            month: format(new Date(monthKey + '-01'), 'MMMM yyyy'),
            bookings: bookings.sort((a, b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime()),
            totalRevenue,
            totalAdvance,
            totalBalance,
            paidBookings,
            pendingBookings
          };
        })
        .sort((a, b) => new Date(b.month + ' 01').getTime() - new Date(a.month + ' 01').getTime());

      setMonthlyPayments(monthlyArray);
      
      // Open current month by default
      if (monthlyArray.length > 0) {
        setOpenMonths({ [monthlyArray[0].month]: true });
      }
    } catch (error) {
      console.error("Error fetching payment archive data:", error);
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

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          Loading payment archive...
        </CardContent>
      </Card>
    );
  }

  if (monthlyPayments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Payment Archive
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8 text-center text-muted-foreground">
          No payment data in the last 2 months.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Payment Archive (Last 2 Months)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {monthlyPayments.map((monthData) => (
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
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <div className="font-medium">₹{monthData.totalRevenue.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Total Revenue</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-green-600">₹{monthData.totalAdvance.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Received</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-red-600">₹{monthData.totalBalance.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Pending</div>
                  </div>
                  <Badge variant="outline">{monthData.bookings.length} bookings</Badge>
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-b bg-muted/20">
                <div className="grid grid-cols-12 text-sm font-medium p-3 border-b">
                  <div className="col-span-4">Guest / Room</div>
                  <div className="col-span-2 text-right">Total</div>
                  <div className="col-span-2 text-right">Advance</div>
                  <div className="col-span-2 text-right">Balance</div>
                  <div className="col-span-1 text-right">Status</div>
                  <div className="col-span-1 text-right">Collection %</div>
                </div>
                {monthData.bookings.map((booking) => {
                  const room = getRoomById(booking.roomId);
                  const isPaid = booking.balanceAmount === 0;
                  const collectionPercentage = booking.totalAmount > 0 
                    ? ((booking.advanceAmount / booking.totalAmount) * 100).toFixed(1)
                    : '0';
                  
                  return (
                    <div key={booking.id} className="grid grid-cols-12 p-3 border-b last:border-0 text-sm items-center hover:bg-muted/30">
                      <div className="col-span-4">
                        <div className="font-medium">{booking.guestName}</div>
                        <div className="text-muted-foreground text-xs">{room?.name}</div>
                        <div className="text-muted-foreground text-xs">
                          {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d")}
                        </div>
                      </div>
                      <div className="col-span-2 text-right font-medium">
                        ₹{booking.totalAmount.toLocaleString()}
                      </div>
                      <div className="col-span-2 text-right text-green-600">
                        ₹{booking.advanceAmount.toLocaleString()}
                      </div>
                      <div className="col-span-2 text-right text-red-600">
                        ₹{booking.balanceAmount.toLocaleString()}
                      </div>
                      <div className="col-span-1 text-right">
                        <Badge variant={isPaid ? 'default' : 'outline'} className={isPaid ? 'bg-green-500' : ''}>
                          {isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                      </div>
                      <div className="col-span-1 text-right">
                        <div className="font-medium">{collectionPercentage}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                          <div 
                            className="bg-green-500 h-1.5 rounded-full" 
                            style={{ width: `${collectionPercentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Summary row */}
                <div className="grid grid-cols-12 p-3 bg-muted/50 text-sm font-medium border-t">
                  <div className="col-span-4">
                    Monthly Summary ({monthData.bookings.length} bookings)
                  </div>
                  <div className="col-span-2 text-right">
                    ₹{monthData.totalRevenue.toLocaleString()}
                  </div>
                  <div className="col-span-2 text-right text-green-600">
                    ₹{monthData.totalAdvance.toLocaleString()}
                  </div>
                  <div className="col-span-2 text-right text-red-600">
                    ₹{monthData.totalBalance.toLocaleString()}
                  </div>
                  <div className="col-span-1 text-right">
                    <div className="text-xs">
                      <div className="text-green-600">{monthData.paidBookings} paid</div>
                      <div className="text-red-600">{monthData.pendingBookings} pending</div>
                    </div>
                  </div>
                  <div className="col-span-1 text-right">
                    {monthData.totalRevenue > 0 
                      ? ((monthData.totalAdvance / monthData.totalRevenue) * 100).toFixed(1)
                      : '0'}%
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
};

export default PaymentArchive;