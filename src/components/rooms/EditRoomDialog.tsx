import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Crown, Users, Tent, Info } from "lucide-react";
import { Room, RoomType } from '@/data/types';
import { useToast } from "@/hooks/use-toast";

interface EditRoomDialogProps {
  room: Room | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateRoom: (updatedRoom: Room) => void;
}

const EditRoomDialog = ({ room, isOpen, onOpenChange, onUpdateRoom }: EditRoomDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Partial<Room>>({});
  const [newAmenity, setNewAmenity] = useState('');
  const [newFeature, setNewFeature] = useState('');
  
  useEffect(() => {
    if (room && isOpen) {
      setFormData({ ...room });
    }
  }, [room, isOpen]);

  const maxCapacity = (formData.capacity || 0) + (formData.maxExtraBeds || 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseInt(value, 10) || 0 }));
  };

  const handleAddAmenity = () => {
    if (newAmenity.trim() && formData.amenities && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...(prev.amenities || []), newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities?.filter(a => a !== amenity) || []
    }));
  };

  const handleAddFeature = () => {
    if (newFeature.trim() && formData.features && !formData.features.includes(newFeature.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...(prev.features || []), newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const handleRemoveFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features?.filter(f => f !== feature) || []
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!room || !formData.name || !formData.capacity || !formData.basePrice) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    
    const updatedRoom: Room = {
      ...room,
      ...formData as Room,
      amenities: formData.amenities || [],
      features: formData.features || []
    };
    
    onUpdateRoom(updatedRoom);
    onOpenChange(false);
    
    toast({
      title: "Room Updated",
      description: `${updatedRoom.name} has been updated successfully.`
    });
  };

  const getRoomTypeIcon = (type: RoomType) => {
    switch (type) {
      case 'luxury_suite': return <Crown className="h-4 w-4" />;
      case 'dormitory': return <Users className="h-4 w-4" />;
      default: return <Tent className="h-4 w-4" />;
    }
  };

  const getRoomTypeLabel = (type: RoomType) => {
    switch (type) {
      case 'luxury_suite': return 'Luxury Suite';
      case 'dormitory': return 'Dormitory';
      default: return 'Standard Tent';
    }
  };

  if (!room) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getRoomTypeIcon(formData.type as RoomType)}
            Edit {getRoomTypeLabel(formData.type as RoomType)}
          </DialogTitle>
          <DialogDescription>
            Update the details for this room. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {/* Room Type (Read-only display) */}
          <div className="space-y-2">
            <Label>Room Type</Label>
            <div className="flex items-center gap-2 h-9 px-3 py-2 rounded-md border bg-muted/50">
              {getRoomTypeIcon(formData.type as RoomType)}
              <span>{getRoomTypeLabel(formData.type as RoomType)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Room Name</Label>
              <Input 
                id="name"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="basePrice">Base Price (₹/night)</Label>
              <Input 
                id="basePrice"
                name="basePrice"
                type="number"
                min="100"
                value={formData.basePrice || ''}
                onChange={handleNumberChange}
                required
              />
            </div>
          </div>
          
          {/* Capacity Section */}
          <div className="p-4 rounded-lg bg-muted/50 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Info className="h-4 w-4 text-primary" />
              Capacity Settings
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="capacity">Base Capacity</Label>
                <Input 
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  max={formData.type === 'dormitory' ? 20 : 6}
                  value={formData.capacity || ''}
                  onChange={handleNumberChange}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxExtraBeds">Extra Beds</Label>
                <Input 
                  id="maxExtraBeds"
                  name="maxExtraBeds"
                  type="number"
                  min="0"
                  max={formData.type === 'dormitory' ? 0 : 4}
                  value={formData.maxExtraBeds || 0}
                  onChange={handleNumberChange}
                  disabled={formData.type === 'dormitory'}
                />
              </div>

              <div className="space-y-2">
                <Label>Max Capacity</Label>
                <div className="h-9 px-3 py-2 rounded-md border bg-background flex items-center">
                  <span className="font-semibold text-primary">{maxCapacity}</span>
                  <span className="text-muted-foreground ml-1">guests</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              rows={3}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status || ''} 
              onValueChange={(value) => handleSelectChange('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-3">
            <Label>Amenities</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {(formData.amenities || []).map((amenity) => (
                <Badge key={amenity} variant="secondary" className="flex items-center gap-1">
                  {amenity}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:text-destructive" 
                    onClick={() => handleRemoveAmenity(amenity)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input 
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                placeholder="Add amenity"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAmenity())}
              />
              <Button type="button" onClick={handleAddAmenity} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-3">
            <Label>Features</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {(formData.features || []).map((feature) => (
                <Badge key={feature} variant="outline" className="flex items-center gap-1">
                  {feature}
                  <X 
                    className="h-3 w-3 cursor-pointer hover:text-destructive" 
                    onClick={() => handleRemoveFeature(feature)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input 
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add feature"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
              />
              <Button type="button" onClick={handleAddFeature} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditRoomDialog;