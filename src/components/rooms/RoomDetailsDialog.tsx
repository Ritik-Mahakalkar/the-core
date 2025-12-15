
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Room } from '@/data/types';
import { Building2, Users, Bed, Edit } from "lucide-react";

interface RoomDetailsDialogProps {
  room: Room | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onBookRoom: () => void;
  onEditRoom: () => void;
}

const RoomDetailsDialog = ({ room, isOpen, onOpenChange, onBookRoom, onEditRoom }: RoomDetailsDialogProps) => {
  if (!room) {
    return null;
  }

  const defaultImage = 'https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?auto=format&fit=crop&q=80&w=2070';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{room.name}</DialogTitle>
          <DialogDescription>
            Luxury Tent with Double Occupancy
          </DialogDescription>
        </DialogHeader>
        
        <div className="relative w-full h-48 rounded-md overflow-hidden mb-4">
          <img 
            src={room.images && room.images.length > 0 ? room.images[0] : defaultImage} 
            alt={room.name} 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2">Tent Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Type</p>
                  <p className="text-sm text-muted-foreground">Luxury Tent</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Capacity</p>
                  <p className="text-sm text-muted-foreground">2 Adults + up to {room.maxExtraBeds} extra beds</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Bed className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Base Price</p>
                  <p className="text-sm text-muted-foreground">₹{room.basePrice}/night</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                  <div className={`h-2.5 w-2.5 rounded-full ${
                    room.status === 'available' ? 'bg-green-500' : 
                    room.status === 'occupied' ? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                </div>
                <div>
                  <p className="font-medium">Status</p>
                  <p className="text-sm text-muted-foreground capitalize">{room.status}</p>
                </div>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-sm text-muted-foreground">{room.description}</p>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities && room.amenities.map((amenity, index) => (
                <Badge key={index} variant="secondary">{amenity}</Badge>
              ))}
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Features</h3>
            <div className="flex flex-wrap gap-2">
              {room.features && room.features.map((feature, index) => (
                <Badge key={index} variant="outline">{feature}</Badge>
              ))}
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex gap-2 sm:justify-end sm:space-x-0">
          <Button variant="outline" onClick={onEditRoom}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Tent
          </Button>
          <Button onClick={onBookRoom}>Book This Tent</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RoomDetailsDialog;
