import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { addBooking, getAllRooms, Room } from '@/data';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon, TrendingUp, TrendingDown } from "lucide-react";
import { format, addDays, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { z } from 'zod';
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { BookingStatus, FoodPreference } from '@/data/types';
import { calculateSeasonalPrice } from '@/data/pricingService';
import { Badge } from "@/components/ui/badge";

interface NewBookingDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
  selectedRoomId?: string;
  createdByUserId?: string;
  createdByUserName?: string;
}

// Extra bed cost per night
const EXTRA_BED_COST = 500;

// Define the booking form schema
const bookingFormSchema = z.object({
  roomId: z.string().nonempty({ message: "Room is required" }),
  guestName: z.string().nonempty({ message: "Guest name is required" }),
  guestEmail: z.string().email({ message: "Valid email is required" }).or(z.string().length(0)),
  guestPhone: z.string().nonempty({ message: "Phone number is required" }),
  guestWhatsapp: z.string().optional(),
  checkIn: z.date(),
  checkOut: z.date(),
  paxCount: z.number().min(1, { message: "At least 1 guest is required" }),
  extraBeds: z.number().min(0),
  foodPreference: z.enum(['veg', 'non-veg', 'jain']),
  totalAmount: z.number().min(0),
  advanceAmount: z.number().min(0),
  status: z.enum(['enquiry', 'confirmed_adv_paid', 'confirmed_adv_unpaid', 'checked_in', 'checked-out', 'cancelled', 'confirmed']),
  notes: z.string().optional(),
  specialRequests: z.string().optional()
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

const NewBookingDialog = ({ isOpen, onOpenChange, onSave, selectedRoomId, createdByUserId, createdByUserName }: NewBookingDialogProps) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [formValues, setFormValues] = useState<Partial<BookingFormValues>>({
    roomId: selectedRoomId || '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    guestWhatsapp: '',
    checkIn: new Date(),
    checkOut: addDays(new Date(), 1),
    paxCount: 2,
    extraBeds: 0,
    foodPreference: 'veg',
    totalAmount: 0,
    advanceAmount: 0,
    status: 'confirmed_adv_unpaid',
    notes: '',
    specialRequests: ''
  });
  
  const [activeTab, setActiveTab] = useState('guest-info');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [seasonalInfo, setSeasonalInfo] = useState<{ multiplier: number; seasonName: string | null } | null>(null);
  const { toast } = useToast();
  
  // Fetch all available rooms
  useEffect(() => {
    const fetchRooms = async () => {
      const allRooms = getAllRooms();
      setRooms(allRooms);
      
      // If no room is selected, default to the first room
      if (!selectedRoomId && allRooms.length > 0) {
        setFormValues(prev => ({
          ...prev,
          roomId: allRooms[0].id,
          totalAmount: calculateTotalAmount(allRooms[0].basePrice, prev.checkIn, prev.checkOut, prev.paxCount || 2, allRooms[0].capacity)
        }));
      } else if (selectedRoomId) {
        // If room is selected, set the total amount based on the room's base price
        const selectedRoom = allRooms.find(room => room.id === selectedRoomId);
        if (selectedRoom) {
          setFormValues(prev => ({
            ...prev,
            totalAmount: calculateTotalAmount(selectedRoom.basePrice, prev.checkIn, prev.checkOut, prev.paxCount || 2, selectedRoom.capacity)
          }));
        }
      }
    };
    
    fetchRooms();
  }, [selectedRoomId]);
  
  const calculateTotalAmount = (
    basePrice: number, 
    checkIn?: Date, 
    checkOut?: Date, 
    paxCount: number = 2, 
    roomCapacity: number = 2
  ): number => {
    if (!checkIn || !checkOut) return basePrice;
    
    const nights = Math.max(1, differenceInDays(checkOut, checkIn));
    const maxCapacityPerRoom = roomCapacity + 2; // Each tent: 2 base + 2 extra beds = 4 total
    const requiredRooms = Math.ceil(paxCount / maxCapacityPerRoom);
    
    let extraBedCount = 0;
    
    // Calculate extra beds needed for the primary room
    if (paxCount > roomCapacity && requiredRooms === 1) {
      extraBedCount = Math.min(paxCount - roomCapacity, 2); // Max 2 extra beds per room
    }
    
    // Update extraBeds in form values
    setFormValues(prev => ({
      ...prev,
      extraBeds: extraBedCount
    }));
    
    // Calculate seasonal pricing
    const { totalPrice: seasonalRoomPrice, averageMultiplier } = calculateSeasonalPrice(basePrice, checkIn, checkOut);
    
    // Update seasonal info for display
    if (averageMultiplier !== 1) {
      const seasonName = averageMultiplier > 1 ? 'Peak Season' : 'Off-Peak Season';
      setSeasonalInfo({ multiplier: averageMultiplier, seasonName });
    } else {
      setSeasonalInfo(null);
    }
    
    // Calculate total cost with seasonal pricing
    let totalCost = seasonalRoomPrice; // Primary room cost with seasonal pricing
    
    // Add cost for additional rooms if needed (also with seasonal pricing)
    if (requiredRooms > 1) {
      totalCost += seasonalRoomPrice * (requiredRooms - 1); // Additional rooms at same rate
    }
    
    // Add extra bed cost for primary room only (no seasonal adjustment for extra beds)
    const extraBedCost = extraBedCount * EXTRA_BED_COST * nights;
    totalCost += extraBedCost;
    
    return Math.round(totalCost);
  };
  
  const handleChange = (field: keyof BookingFormValues, value: any) => {
    setFormValues(prev => {
      const updatedValues = { ...prev, [field]: value };
      
      // Clear error when field is edited
      if (errors[field]) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
      
      // Calculate room price when room, dates, or paxCount changes
      if (field === 'roomId' || field === 'checkIn' || field === 'checkOut' || field === 'paxCount') {
        const room = rooms.find(r => r.id === (field === 'roomId' ? value : updatedValues.roomId));
        if (room && updatedValues.checkIn && updatedValues.checkOut) {
          updatedValues.totalAmount = calculateTotalAmount(
            room.basePrice,
            updatedValues.checkIn,
            updatedValues.checkOut,
            field === 'paxCount' ? value : updatedValues.paxCount || 2,
            room.capacity
          );
        }
      }
      
      return updatedValues;
    });
  };
  
  const validateForm = (): boolean => {
    try {
      bookingFormSchema.parse(formValues);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };
  
  const handleAdvanceChange = (value: number) => {
    setFormValues(prev => {
      const total = prev.totalAmount || 0;
      const advance = Math.min(total, value); // Ensure advance doesn't exceed total
      return {
        ...prev,
        advanceAmount: advance,
        status: advance > 0 ? 'confirmed_adv_paid' : 'confirmed_adv_unpaid'
      };
    });
  };
  
  const handleSubmit = async () => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please check the form for errors",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await addBooking(
        {
          roomId: formValues.roomId!,
          guestName: formValues.guestName!,
          guestEmail: formValues.guestEmail || '',
          guestPhone: formValues.guestPhone!,
          guestWhatsapp: formValues.guestWhatsapp || '',
          checkIn: formValues.checkIn!,
          checkOut: formValues.checkOut!,
          totalAmount: formValues.totalAmount!,
          advanceAmount: formValues.advanceAmount || 0,
          balanceAmount: (formValues.totalAmount || 0) - (formValues.advanceAmount || 0),
          status: formValues.status!,
          notes: formValues.notes,
          specialRequests: formValues.specialRequests,
          paxCount: formValues.paxCount || 2,
          extraBeds: formValues.extraBeds || 0,
          foodPreference: formValues.foodPreference || 'veg'
        },
        createdByUserId // Pass the user's UUID
      );
      
      toast({
        title: "Booking Created",
        description: `Booking for ${formValues.guestName} has been created.`
      });
      
      onSave();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create booking",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Booking</DialogTitle>
          <DialogDescription>
            Fill out the details to create a new booking. Move through tabs to complete all required information.
            {createdByUserName && (
              <div className="mt-2 text-sm text-muted-foreground">
                Creating booking as <span className="font-medium text-foreground">{createdByUserName}</span>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="guest-info">Guest Info</TabsTrigger>
            <TabsTrigger value="stay-details">Stay Details</TabsTrigger>
            <TabsTrigger value="payment">Payment</TabsTrigger>
          </TabsList>
          
          <TabsContent value="guest-info" className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guestName">Guest Name *</Label>
                <Input 
                  id="guestName"
                  value={formValues.guestName || ''}
                  onChange={e => handleChange('guestName', e.target.value)}
                  className={errors.guestName ? "border-red-500" : ""}
                />
                {errors.guestName && <p className="text-sm text-red-500">{errors.guestName}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="guestEmail">Email</Label>
                <Input 
                  id="guestEmail"
                  type="email"
                  value={formValues.guestEmail || ''}
                  onChange={e => handleChange('guestEmail', e.target.value)}
                  className={errors.guestEmail ? "border-red-500" : ""}
                />
                {errors.guestEmail && <p className="text-sm text-red-500">{errors.guestEmail}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="guestPhone">Phone Number *</Label>
                <Input 
                  id="guestPhone"
                  value={formValues.guestPhone || ''}
                  onChange={e => handleChange('guestPhone', e.target.value)}
                  className={errors.guestPhone ? "border-red-500" : ""}
                />
                {errors.guestPhone && <p className="text-sm text-red-500">{errors.guestPhone}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="guestWhatsapp">WhatsApp Number (if different)</Label>
                <Input 
                  id="guestWhatsapp"
                  value={formValues.guestWhatsapp || ''}
                  onChange={e => handleChange('guestWhatsapp', e.target.value)}
                />
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="specialRequests">Special Requests</Label>
                <Textarea 
                  id="specialRequests"
                  value={formValues.specialRequests || ''}
                  onChange={e => handleChange('specialRequests', e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex justify-end">
              <Button type="button" onClick={() => setActiveTab('stay-details')}>
                Next
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="stay-details" className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="room">Room *</Label>
                <Select 
                  value={formValues.roomId} 
                  onValueChange={value => handleChange('roomId', value)}
                >
                  <SelectTrigger className={errors.roomId ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select a room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms
                      .filter(room => room.status !== 'maintenance') // Filter out rooms under maintenance
                      .map(room => (
                        <SelectItem key={room.id} value={room.id}>
                          {room.name} - ₹{room.basePrice}/night
                        </SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
                {errors.roomId && <p className="text-sm text-red-500">{errors.roomId}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formValues.status} 
                  onValueChange={value => handleChange('status', value as BookingStatus)}
                >
                  <SelectTrigger className={errors.status ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enquiry">Enquiry</SelectItem>
                    <SelectItem value="confirmed_adv_unpaid">Confirmed (Advance Unpaid)</SelectItem>
                    <SelectItem value="confirmed_adv_paid">Confirmed (Advance Paid)</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="checked_in">Checked In</SelectItem>
                    <SelectItem value="checked-out">Checked Out</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
              </div>
              
              <div className="space-y-2">
                <Label>Check-In Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        errors.checkIn ? "border-red-500" : ""
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formValues.checkIn ? format(formValues.checkIn, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formValues.checkIn}
                      onSelect={date => date && handleChange('checkIn', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.checkIn && <p className="text-sm text-red-500">{errors.checkIn}</p>}
              </div>
              
              <div className="space-y-2">
                <Label>Check-Out Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        errors.checkOut ? "border-red-500" : ""
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formValues.checkOut ? format(formValues.checkOut, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formValues.checkOut}
                      onSelect={date => date && handleChange('checkOut', date)}
                      disabled={date => date < (formValues.checkIn || new Date())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.checkOut && <p className="text-sm text-red-500">{errors.checkOut}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="paxCount">Number of Guests *</Label>
                <Input 
                  id="paxCount"
                  type="number"
                  min={1}
                  value={formValues.paxCount || 2}
                  onChange={e => handleChange('paxCount', parseInt(e.target.value))}
                  className={errors.paxCount ? "border-red-500" : ""}
                />
                {errors.paxCount && <p className="text-sm text-red-500">{errors.paxCount}</p>}
                
                {/* Show multiple rooms warning */}
                {(() => {
                  const selectedRoom = rooms.find(r => r.id === formValues.roomId);
                  const maxCapacityPerRoom = selectedRoom ? selectedRoom.capacity + selectedRoom.maxExtraBeds : 4;
                  const requiredRooms = Math.ceil((formValues.paxCount || 2) / maxCapacityPerRoom);
                  
                  if (requiredRooms > 1) {
                    return (
                      <div className="text-sm text-amber-600 mt-1 p-2 bg-amber-50 rounded-md border border-amber-200">
                        <strong>Multiple Tents Required:</strong> This booking needs {requiredRooms} tents for {formValues.paxCount} guests.
                        The system will automatically assign additional available tents.
                      </div>
                    );
                  }
                  
                  if (formValues.extraBeds && formValues.extraBeds > 0) {
                    return (
                      <div className="text-sm text-amber-600 mt-1">
                        {formValues.extraBeds} extra {formValues.extraBeds === 1 ? 'bed' : 'beds'} will be required
                        (₹{EXTRA_BED_COST} per bed per night)
                      </div>
                    );
                  }
                  
                  return null;
                })()}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="extraBeds">Extra Beds</Label>
                <Input 
                  id="extraBeds"
                  type="number"
                  min={0}
                  max={2}
                  value={formValues.extraBeds || 0}
                  onChange={e => handleChange('extraBeds', parseInt(e.target.value))}
                  className={errors.extraBeds ? "border-red-500" : ""}
                />
                {errors.extraBeds && <p className="text-sm text-red-500">{errors.extraBeds}</p>}
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label>Food Preference</Label>
                <RadioGroup 
                  value={formValues.foodPreference || 'veg'} 
                  onValueChange={value => handleChange('foodPreference', value as FoodPreference)}
                  className="flex space-x-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="veg" id="veg" />
                    <Label htmlFor="veg">Vegetarian</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="non-veg" id="non-veg" />
                    <Label htmlFor="non-veg">Non-Vegetarian</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="jain" id="jain" />
                    <Label htmlFor="jain">Jain</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setActiveTab('guest-info')}>
                Back
              </Button>
              <Button type="button" onClick={() => setActiveTab('payment')}>
                Next
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="payment" className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalAmount">Total Amount *</Label>
                <Input 
                  id="totalAmount"
                  type="number"
                  min={0}
                  value={formValues.totalAmount || 0}
                  onChange={e => handleChange('totalAmount', parseInt(e.target.value))}
                  className={errors.totalAmount ? "border-red-500" : ""}
                />
                {errors.totalAmount && <p className="text-sm text-red-500">{errors.totalAmount}</p>}
                
                {/* Seasonal pricing indicator */}
                {seasonalInfo && (
                  <div className={cn(
                    "flex items-center gap-2 text-xs p-2 rounded-md mt-1",
                    seasonalInfo.multiplier > 1 
                      ? "bg-destructive/10 text-destructive" 
                      : "bg-secondary/10 text-secondary"
                  )}>
                    {seasonalInfo.multiplier > 1 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>
                      {seasonalInfo.seasonName}: {seasonalInfo.multiplier > 1 ? '+' : ''}
                      {Math.round((seasonalInfo.multiplier - 1) * 100)}% rate adjustment
                    </span>
                  </div>
                )}
                
                {formValues.extraBeds && formValues.extraBeds > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Includes ₹{formValues.extraBeds * EXTRA_BED_COST * 
                    (formValues.checkIn && formValues.checkOut ? 
                      Math.max(1, differenceInDays(formValues.checkOut, formValues.checkIn)) : 1)} for extra beds
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="advanceAmount">Advance Amount Paid</Label>
                <Input 
                  id="advanceAmount"
                  type="number"
                  min={0}
                  max={formValues.totalAmount || 0}
                  value={formValues.advanceAmount || 0}
                  onChange={e => handleAdvanceChange(parseInt(e.target.value))}
                />
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">Payment Notes</Label>
                <Textarea 
                  id="notes"
                  value={formValues.notes || ''}
                  onChange={e => handleChange('notes', e.target.value)}
                  placeholder="Add any payment notes or special conditions"
                  rows={3}
                />
              </div>
              
              <div className="md:col-span-2">
                <div className="bg-muted p-4 rounded-md">
                  <div className="flex justify-between mb-2">
                    <span>Total Amount:</span>
                    <span className="font-medium">₹{formValues.totalAmount || 0}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Advance Payment:</span>
                    <span className="font-medium">₹{formValues.advanceAmount || 0}</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium border-t pt-2">
                    <span>Balance Due:</span>
                    <span>₹{(formValues.totalAmount || 0) - (formValues.advanceAmount || 0)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setActiveTab('stay-details')}>
                Back
              </Button>
              
              {createdByUserName && (
                <div className="text-sm text-muted-foreground flex items-center">
                  <span>Creating booking as {createdByUserName}</span>
                </div>
              )}
              
              <Button 
                type="button" 
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating..." : "Create Booking"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewBookingDialog;
