
import { Booking, getRoomById, getBookingsForRoom } from '@/data';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { Tent, Users, BedDouble } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getAllRoomIdsFromBooking, getMultipleRoomsDisplay } from '@/utils/bookingRoomUtils';

interface ViewBookingDialogProps {
  booking: Booking | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (booking: Booking) => void;
}

const ViewBookingDialog = ({ booking, isOpen, onOpenChange, onEdit }: ViewBookingDialogProps) => {
  const [relatedTents, setRelatedTents] = useState<Booking[]>([]);
  const { currentUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchRelatedBookings = async () => {
      if (booking && booking.specialRequests && booking.specialRequests.includes('Main tent of')) {
        // This is the main booking of a multi-tent group
        const roomBookings = await getBookingsForRoom(booking.roomId);
        
        // Find bookings that are part of the same group (matching dates and similar names)
        const related = roomBookings.filter(rb => 
          rb.id !== booking.id && 
          rb.guestName.includes(booking.guestName.split(' (')[0]) &&
          new Date(rb.checkIn).getTime() === new Date(booking.checkIn).getTime() &&
          new Date(rb.checkOut).getTime() === new Date(booking.checkOut).getTime() &&
          rb.specialRequests && rb.specialRequests.includes('Additional tent')
        );
        
        setRelatedTents(related);
      } else {
        setRelatedTents([]);
      }
    };
    
    if (isOpen && booking) {
      fetchRelatedBookings();
    }
  }, [booking, isOpen]);

  if (!booking) return null;

  // Calculate number of tents needed based on pax count
  const MAX_GUESTS_PER_TENT = 4;
  const tentsNeeded = Math.ceil(booking.paxCount / MAX_GUESTS_PER_TENT);
  const isMultipleTents = tentsNeeded > 1;
  
  // Determine if this is part of a multi-tent booking
  const isPartOfMultiTentBooking = booking.specialRequests && 
    (booking.specialRequests.includes('Main tent of') || booking.specialRequests.includes('Additional tent'));
  
  // Get total number of tents from special requests if it exists
  let totalBookedTents = 1;
  if (isPartOfMultiTentBooking) {
    const mainTentMatch = booking.specialRequests?.match(/Main tent of (\d+) total/);
    if (mainTentMatch && mainTentMatch[1]) {
      totalBookedTents = parseInt(mainTentMatch[1]);
    }
  }
  
  // Total guests across all tents
  const totalGuests = isPartOfMultiTentBooking ? 
    booking.paxCount + relatedTents.reduce((sum, tent) => sum + tent.paxCount, 0) : 
    booking.paxCount;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Booking Details</DialogTitle>
          <DialogDescription>
            Full information about this booking.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Guest Name</p>
              <p>{booking.guestName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Guest Email</p>
              <p>{booking.guestEmail}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Room</p>
              <p>{getRoomById(booking.roomId)?.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Status</p>
              <Badge variant={
                booking.status === 'confirmed_adv_paid' || booking.status === 'confirmed_adv_unpaid' || booking.status === 'confirmed' ? 'outline' :
                booking.status === 'checked_in' ? 'secondary' :
                booking.status === 'checked-out' ? 'default' : 'destructive'
              }>
                {booking.status.replace('_', ' ')}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Check In</p>
              <p>{format(new Date(booking.checkIn), "MMM d, yyyy")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Check Out</p>
              <p>{format(new Date(booking.checkOut), "MMM d, yyyy")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Total Amount</p>
              <p>₹{booking.totalAmount}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Amount Paid</p>
              <p>₹{booking.advanceAmount}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Number of Guests</p>
              </div>
              <p className="font-medium">{booking.paxCount || 2}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <BedDouble className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Extra Beds</p>
              </div>
              <p>{booking.extraBeds || 0}</p>
            </div>
            
            {isPartOfMultiTentBooking && (
              <div className="col-span-2 p-2 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center gap-2">
                  <Tent className="h-5 w-5 text-green-600" />
                  <p className="font-medium text-green-800">
                    {booking.specialRequests?.includes('Main tent') 
                      ? `Main Tent (1/${totalBookedTents})` 
                      : `Additional Tent`}
                  </p>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  This is part of a {totalBookedTents}-tent booking with {totalGuests} total guests.
                </p>
                {relatedTents.length > 0 && (
                  <div className="mt-2 text-sm text-green-700">
                    <p className="font-medium">Related tents:</p>
                    <ul className="list-disc pl-5 mt-1">
                      {relatedTents.map((tent, i) => (
                        <li key={i}>{tent.guestName} ({tent.paxCount} guests)</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            
            {/* Updated multiple rooms display */}
            {getMultipleRoomsDisplay(booking) && (
              <div className="col-span-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
                <div className="flex items-center gap-2">
                  <Tent className="h-5 w-5 text-amber-600" />
                  <p className="font-medium text-amber-800">Multiple Tents Required</p>
                </div>
                <p className="text-sm text-amber-700 mt-1">
                  {getMultipleRoomsDisplay(booking)}
                </p>
              </div>
            )}
            
            <div className="space-y-1">
              <p className="text-sm font-medium">Food Preference</p>
              <p className="capitalize">{booking.foodPreference || 'Vegetarian'}</p>
            </div>
            
            {booking.createdBy && (
              <div className="col-span-2 space-y-1">
                <p className="text-sm font-medium">Created By</p>
                <p className="text-sm text-muted-foreground">{booking.createdBy}</p>
              </div>
            )}
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-medium">Special Requests</p>
            <p className="text-sm">{booking.specialRequests || 'None'}</p>
          </div>
        </div>
        
        <DialogFooter className="flex justify-between">
          <Button variant="outline" onClick={() => {
            if (currentUser?.role === 'staff') {
              toast({
                title: "Access Denied",
                description: "Staff users cannot edit bookings. Please contact your manager.",
                variant: "destructive"
              });
              return;
            }
            onOpenChange(false);
            onEdit(booking);
          }}>
            Edit Booking
          </Button>
          <DialogClose asChild>
            <Button>Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewBookingDialog;
