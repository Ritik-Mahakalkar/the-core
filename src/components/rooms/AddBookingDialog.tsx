
import { Room } from '@/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Tent } from 'lucide-react';

interface AddBookingDialogProps {
  room: Room | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBooking: () => void;
}

const AddBookingDialog = ({ room, isOpen, onOpenChange, onCreateBooking }: AddBookingDialogProps) => {
  const [paxCount, setPaxCount] = useState(2);
  const [extraBeds, setExtraBeds] = useState(0);
  const [foodPreference, setFoodPreference] = useState<'veg' | 'non-veg' | 'jain'>('veg');
  const [additionalTents, setAdditionalTents] = useState(0);
  const { toast } = useToast();

  // Fixed issue: Check for null room before accessing properties
  useEffect(() => {
    if (!room) return;
    
    // For any number of people, calculate how many tents are needed
    // Each tent can hold max 4 people
    const maxPerTent = 4;
    const totalTentsNeeded = Math.ceil(paxCount / maxPerTent);
    
    // We already have one tent, so subtract 1 for additional tents
    setAdditionalTents(Math.max(0, totalTentsNeeded - 1));
    
    // Calculate extra beds if pax count exceeds room capacity but is still in 1 tent
    if (paxCount > room.capacity && paxCount <= maxPerTent) {
      setExtraBeds(paxCount - room.capacity);
    } else {
      setExtraBeds(0);
    }
  }, [paxCount, room]);

  const handlePaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    setPaxCount(count);
  };

  const handleCreateBooking = () => {
    // Show a toast message about multiple tents
    if (additionalTents > 0) {
      toast({
        title: `${additionalTents + 1} tents will be booked`,
        description: `This booking requires ${additionalTents + 1} tents in total for ${paxCount} guests.`,
        variant: "default"
      });
    }
    
    onCreateBooking();
  };

  // Guard clause if room is null
  if (!room) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Book {room.name}</DialogTitle>
          <DialogDescription>
            Create a new booking for this room.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between">
            <span>Room Type:</span>
            <span className="font-medium capitalize">{room.type}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Price per Night:</span>
            <span className="font-medium">₹{room.basePrice}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Status:</span>
            <Badge variant={room.status === 'available' ? 'outline' : 'secondary'} className="capitalize">
              {room.status}
            </Badge>
          </div>
          
          <div className="space-y-2 pt-2">
            <Label htmlFor="paxCount">Number of Guests</Label>
            <div className="flex items-center space-x-2">
              <Input 
                id="paxCount" 
                type="number" 
                min={1} 
                max={20} 
                value={paxCount} 
                onChange={handlePaxChange} 
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">
                (Tent capacity: {room.capacity})
              </span>
            </div>
            
            {extraBeds > 0 && (
              <div className="text-sm text-amber-600">
                {extraBeds} extra {extraBeds === 1 ? 'bed' : 'beds'} will be required (additional charges may apply)
              </div>
            )}
            
            {additionalTents > 0 && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md text-green-800">
                <div className="flex items-center gap-2">
                  <Tent className="h-5 w-5 text-green-600" />
                  <p className="font-medium">Multiple tents will be booked</p>
                </div>
                <p className="text-sm">
                  For {paxCount} guests, {additionalTents + 1} tents will be booked automatically.
                </p>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>Food Preference</Label>
            <RadioGroup 
              value={foodPreference} 
              onValueChange={(value) => setFoodPreference(value as 'veg' | 'non-veg' | 'jain')}
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="veg" id="veg" />
                <Label htmlFor="veg" className="cursor-pointer">Vegetarian</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="non-veg" id="non-veg" />
                <Label htmlFor="non-veg" className="cursor-pointer">Non-Vegetarian</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jain" id="jain" />
                <Label htmlFor="jain" className="cursor-pointer">Jain</Label>
              </div>
            </RadioGroup>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateBooking}>
            Proceed to Booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddBookingDialog;
