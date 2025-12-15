
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Eye, Pencil, UserRound } from "lucide-react";
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { Booking, getRoomById } from '@/data';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getRoomNamesDisplay, getUserDisplayName } from '@/utils/displayUtils';

interface BookingItemProps {
  booking: Booking;
  onDelete: (id: string) => void;
  onView: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
}

const BookingItem = ({ booking, onDelete, onView, onEdit }: BookingItemProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [creatorName, setCreatorName] = useState<string>('');
  const room = getRoomById(booking.roomId);
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  
  // Fetch creator name when component mounts
  useEffect(() => {
    if (booking.createdBy) {
      getUserDisplayName(booking.createdBy).then(setCreatorName);
    }
  }, [booking.createdBy]);
  
  const handleDelete = () => {
    onDelete(booking.id);
    setIsDeleteDialogOpen(false);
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
  
  return (
    <>
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between p-4 border-b last:border-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium">{booking.guestName}</h3>
            <Badge variant={
              booking.status === 'confirmed_adv_paid' || booking.status === 'confirmed_adv_unpaid' || booking.status === 'confirmed' ? 'outline' :
              booking.status === 'checked_in' ? 'secondary' :
              booking.status === 'checked-out' ? 'default' : 'destructive'
            }>
              {getStatusDisplayText(booking.status)}
            </Badge>
            
            {/* Display creator info with tooltip */}
            {booking.createdBy && creatorName && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center text-xs text-muted-foreground gap-1">
                      <UserRound className="h-3 w-3" />
                      <span>{creatorName}</span>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Created by {creatorName}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {getRoomNamesDisplay(booking)} · {formatInTimeZone(new Date(booking.checkIn), 'Asia/Kolkata', "MMM d")} - {formatInTimeZone(new Date(booking.checkOut), 'Asia/Kolkata', "MMM d, yyyy")}
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-4 md:items-center w-full md:w-auto">
          <div className="flex gap-4 flex-1 md:flex-auto">
            <div className="text-sm">
              <span className="text-muted-foreground">Total:</span> ₹{booking.totalAmount}
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Paid:</span> ₹{booking.advanceAmount}
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Due:</span> ₹{booking.balanceAmount}
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onView(booking)}
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => onEdit(booking)}
            >
              <Pencil className="h-4 w-4 mr-1" />
              Edit
            </Button>
            {isAdmin && (
              <Button 
                size="sm" 
                variant="ghost" 
                className="px-2 text-destructive hover:text-destructive" 
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the booking
              for {booking.guestName} and remove the data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BookingItem;
