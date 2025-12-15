
import { useState, useEffect } from 'react';
import { Booking, getAllRooms, updateBooking } from '@/data';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { format } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { useToast } from '@/hooks/use-toast';
import { BookingStatus, FoodPreference } from '@/data/types';

interface EditBookingDialogProps {
  booking: Booking | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

const EditBookingDialog = ({ booking, isOpen, onOpenChange, onSave }: EditBookingDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    roomId: '',
    status: 'confirmed_adv_paid' as BookingStatus,
    checkIn: '',
    checkOut: '',
    totalAmount: '0',
    advanceAmount: '0',
    paxCount: '2',
    extraBeds: '0',
    foodPreference: 'veg' as FoodPreference,
    specialRequests: ''
  });

  useEffect(() => {
    if (booking) {
      setFormData({
        guestName: booking.guestName,
        guestEmail: booking.guestEmail || '',
        guestPhone: booking.guestPhone,
        roomId: booking.roomId,
        status: booking.status,
        checkIn: formatInTimeZone(new Date(booking.checkIn), 'Asia/Kolkata', 'yyyy-MM-dd'),
        checkOut: formatInTimeZone(new Date(booking.checkOut), 'Asia/Kolkata', 'yyyy-MM-dd'),
        totalAmount: booking.totalAmount.toString(),
        advanceAmount: booking.advanceAmount.toString(),
        paxCount: booking.paxCount.toString(),
        extraBeds: booking.extraBeds.toString(),
        foodPreference: booking.foodPreference,
        specialRequests: booking.specialRequests || ''
      });
    }
  }, [booking]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // If totalAmount is changed manually, recalculate the balance
    if (name === 'totalAmount' || name === 'advanceAmount') {
      const totalAmount = parseFloat(name === 'totalAmount' ? value : formData.totalAmount) || 0;
      const advanceAmount = parseFloat(name === 'advanceAmount' ? value : formData.advanceAmount) || 0;
      // No need to update balance here as it's calculated on save
    }
  };

  const handleFoodPreferenceChange = (value: string) => {
    setFormData(prev => ({ ...prev, foodPreference: value as FoodPreference }));
  };

  const handleSubmit = async () => {
    if (!booking) return;
    
    if (!formData.guestName || !formData.guestPhone || !formData.roomId || !formData.checkIn || !formData.checkOut) {
      toast({
        title: "Missing information",
        description: "Please fill all required fields.",
        variant: "destructive"
      });
      return;
    }

    const checkInDate = new Date(formData.checkIn);
    const checkOutDate = new Date(formData.checkOut);
    
    if (checkOutDate <= checkInDate) {
      toast({
        title: "Invalid dates",
        description: "Check-out date must be after check-in date.",
        variant: "destructive"
      });
      return;
    }

    const totalAmount = parseFloat(formData.totalAmount);
    const advanceAmount = parseFloat(formData.advanceAmount);
    
    try {
      // Convert dates to Asia/Kolkata timezone for storage
      const checkInIST = fromZonedTime(new Date(formData.checkIn), 'Asia/Kolkata');
      const checkOutIST = fromZonedTime(new Date(formData.checkOut), 'Asia/Kolkata');
      
      await updateBooking({
        ...booking,
        guestName: formData.guestName,
        guestEmail: formData.guestEmail,
        guestPhone: formData.guestPhone,
        guestWhatsapp: formData.guestPhone, // Using the same number for WhatsApp
        roomId: formData.roomId,
        status: formData.status as BookingStatus,
        checkIn: checkInIST,
        checkOut: checkOutIST,
        totalAmount: totalAmount,
        advanceAmount: advanceAmount,
        balanceAmount: totalAmount - advanceAmount,
        paxCount: parseInt(formData.paxCount),
        extraBeds: parseInt(formData.extraBeds),
        foodPreference: formData.foodPreference as FoodPreference,
        specialRequests: formData.specialRequests
      });
      
      onSave();
    } catch (error) {
      console.error("Error updating booking:", error);
      toast({
        title: "Error",
        description: "Failed to update booking. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (!booking) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Booking</DialogTitle>
          <DialogDescription>
            Make changes to the booking details below.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="guestName">Guest Name*</Label>
              <Input 
                id="guestName" 
                name="guestName" 
                value={formData.guestName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="guestEmail">Guest Email</Label>
              <Input 
                id="guestEmail" 
                name="guestEmail" 
                type="email" 
                value={formData.guestEmail}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="guestPhone">Phone Number*</Label>
              <Input 
                id="guestPhone" 
                name="guestPhone" 
                type="tel" 
                value={formData.guestPhone}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="roomId">Room*</Label>
              <select 
                id="roomId"
                name="roomId"
                value={formData.roomId}
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                {getAllRooms().map(room => (
                  <option key={room.id} value={room.id}>
                    {room.name} ({room.status}) - ₹{room.basePrice}/night
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status*</Label>
              <select 
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="enquiry">Enquiry</option>
                <option value="confirmed_adv_paid">Confirmed (Advance Paid)</option>
                <option value="confirmed_adv_unpaid">Confirmed (Advance Unpaid)</option>
                <option value="checked_in">Checked In</option>
                <option value="checked-out">Checked Out</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkIn">Check In*</Label>
              <Input 
                id="checkIn" 
                name="checkIn" 
                type="date" 
                value={formData.checkIn}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check Out*</Label>
              <Input 
                id="checkOut" 
                name="checkOut" 
                type="date" 
                value={formData.checkOut}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paxCount">Number of Guests*</Label>
              <Input 
                id="paxCount"
                name="paxCount" 
                type="number" 
                min="1" 
                max="5" 
                value={formData.paxCount}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="extraBeds">Extra Beds</Label>
              <Input 
                id="extraBeds"
                name="extraBeds" 
                type="number" 
                min="0" 
                max="3" 
                value={formData.extraBeds}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalAmount">Total Amount (₹)*</Label>
              <Input 
                id="totalAmount" 
                name="totalAmount" 
                type="number" 
                value={formData.totalAmount}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-muted-foreground">You can adjust the total amount to include extra charges.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="advanceAmount">Advance Amount (₹)*</Label>
              <Input 
                id="advanceAmount" 
                name="advanceAmount" 
                type="number" 
                value={formData.advanceAmount}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Food Preference*</Label>
            <RadioGroup 
              value={formData.foodPreference} 
              onValueChange={handleFoodPreferenceChange}
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="veg" id="edit-veg" />
                <Label htmlFor="edit-veg" className="cursor-pointer">Vegetarian</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="non-veg" id="edit-non-veg" />
                <Label htmlFor="edit-non-veg" className="cursor-pointer">Non-Vegetarian</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jain" id="edit-jain" />
                <Label htmlFor="edit-jain" className="cursor-pointer">Jain</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="specialRequests">Special Requests</Label>
            <Input 
              id="specialRequests"
              name="specialRequests"
              value={formData.specialRequests}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditBookingDialog;
