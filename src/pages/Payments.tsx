
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Filter, DollarSign, Calendar, Edit, Tent } from "lucide-react";
import { Input } from "@/components/ui/input";
import { getAllBookings, getRoomById, Booking } from '@/data';
import { format } from 'date-fns';
import EditPaymentDialog from '@/components/payments/EditPaymentDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PaymentArchive from '@/components/payments/PaymentArchive';

const PaymentsPage = () => {
  const [activeTab, setActiveTab] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  // Stats
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  
  const fetchData = async () => {
    setLoading(true);
    try {
      const fetchedBookings = await getAllBookings();
      setBookings(fetchedBookings);
      
      // Calculate stats
      const revenue = fetchedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
      const paid = fetchedBookings.reduce((sum, booking) => sum + booking.advanceAmount, 0);
      const pending = fetchedBookings.reduce((sum, booking) => sum + booking.balanceAmount, 0);
      
      setTotalRevenue(revenue);
      setPaidAmount(paid);
      setPendingAmount(pending);
    } catch (error) {
      console.error("Error fetching bookings for payments:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, []);
  
  // Filter bookings based on search term and payment status
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.guestEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getRoomById(booking.roomId)?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      false;
    
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'paid' && booking.balanceAmount === 0) ||
      (filter === 'pending' && booking.balanceAmount > 0);
    
    return matchesSearch && matchesFilter;
  });
  
  const handleEditPayment = (booking: Booking) => {
    setSelectedBooking(booking);
    setEditDialogOpen(true);
  };

  // Helper to check if booking is part of a multi-tent booking
  const isMultiTentBooking = (booking: Booking): boolean => {
    return booking.specialRequests !== undefined && 
      (booking.specialRequests.includes('Main tent of') || 
       booking.specialRequests.includes('Additional tent'));
  };

  // Helper to get tent information
  const getTentInfo = (booking: Booking): { isMainTent: boolean, tentNumber?: string, totalTents?: number } => {
    if (!booking.specialRequests) return { isMainTent: false };
    
    if (booking.specialRequests.includes('Main tent of')) {
      const match = booking.specialRequests.match(/Main tent of (\d+) total/);
      if (match && match[1]) {
        return { 
          isMainTent: true, 
          tentNumber: '1', 
          totalTents: parseInt(match[1]) 
        };
      }
    } else if (booking.specialRequests.includes('Additional tent')) {
      const match = booking.specialRequests.match(/Additional tent (\d+)\/(\d+)/);
      if (match && match[1] && match[2]) {
        return { 
          isMainTent: false, 
          tentNumber: match[1],
          totalTents: parseInt(match[2])
        };
      }
    }
    
    return { isMainTent: false };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">Track and manage all payment transactions.</p>
        </div>
        <Button className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          <span>Export Report</span>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="current">Current Payments</TabsTrigger>
          <TabsTrigger value="archive">Payment Archive</TabsTrigger>
        </TabsList>
        
        <TabsContent value="current" className="space-y-6">

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground">From all bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              Amount Received
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">₹{paidAmount.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground">{totalRevenue ? ((paidAmount / totalRevenue) * 100).toFixed(1) : '0'}% of total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-red-500" />
              Pending Collection
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">₹{pendingAmount.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground">{totalRevenue ? ((pendingAmount / totalRevenue) * 100).toFixed(1) : '0'}% of total</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by guest, room, or booking ID..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <div className="flex border rounded-md overflow-hidden">
            <Button 
              variant={filter === 'all' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setFilter('all')}
            >
              All
            </Button>
            <Button 
              variant={filter === 'paid' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setFilter('paid')}
            >
              Paid
            </Button>
            <Button 
              variant={filter === 'pending' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setFilter('pending')}
            >
              Pending
            </Button>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="p-4 pb-2 border-b">
          <div className="grid grid-cols-12 text-sm font-medium">
            <div className="col-span-4">Guest / Booking</div>
            <div className="col-span-2 text-right">Total Amount</div>
            <div className="col-span-2 text-right">Advance</div>
            <div className="col-span-2 text-right">Balance</div>
            <div className="col-span-1 text-right">Status</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading payment data...
            </div>
          ) : filteredBookings.length > 0 ? (
            <div>
              {filteredBookings.map((booking) => {
                const room = getRoomById(booking.roomId);
                const isPaid = booking.balanceAmount === 0;
                const isMultiTent = isMultiTentBooking(booking);
                const tentInfo = isMultiTent ? getTentInfo(booking) : null;
                
                return (
                  <div key={booking.id} className="grid grid-cols-12 p-4 border-b last:border-0 text-sm items-center">
                    <div className="col-span-4">
                      <div className="font-medium flex items-center gap-1">
                        {booking.guestName}
                        {isMultiTent && (
                          <span className="inline-flex items-center text-xs bg-green-100 text-green-800 rounded px-1.5 py-0.5 ml-1">
                            <Tent className="h-3 w-3 mr-0.5" />
                            {tentInfo?.isMainTent 
                              ? `Main Tent (${tentInfo.tentNumber}/${tentInfo.totalTents})` 
                              : `Tent ${tentInfo?.tentNumber}/${tentInfo?.totalTents}`}
                          </span>
                        )}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {room?.name} · {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}
                      </div>
                      {booking.paxCount > 0 && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {booking.paxCount} {booking.paxCount === 1 ? 'guest' : 'guests'}
                        </div>
                      )}
                    </div>
                    <div className="col-span-2 text-right font-medium">
                      ₹{booking.totalAmount}
                    </div>
                    <div className="col-span-2 text-right">
                      ₹{booking.advanceAmount}
                    </div>
                    <div className="col-span-2 text-right">
                      ₹{booking.balanceAmount}
                    </div>
                    <div className="col-span-1 text-right">
                      <Badge variant={isPaid ? 'default' : 'outline'} className={isPaid ? 'bg-green-500' : ''}>
                        {isPaid ? 'Paid' : 'Pending'}
                      </Badge>
                    </div>
                    <div className="col-span-1 text-right">
                      {!isPaid && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleEditPayment(booking)}
                          title="Edit Payment"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              No payment records matching your criteria were found.
            </div>
          )}
        </CardContent>
      </Card>
      
        <EditPaymentDialog 
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          booking={selectedBooking}
          onRefresh={fetchData}
        />
        </TabsContent>
        
        <TabsContent value="archive">
          <PaymentArchive />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PaymentsPage;
