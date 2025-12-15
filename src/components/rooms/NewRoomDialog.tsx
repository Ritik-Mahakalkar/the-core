import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, Crown, Users, Tent, Info } from "lucide-react";
import { Room, RoomType } from '@/data/types';
import { useToast } from "@/hooks/use-toast";

interface NewRoomDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateRoom: (room: Omit<Room, 'id'>) => void;
}

const roomTypePresets: Record<RoomType, { capacity: number; maxExtraBeds: number; basePrice: number; amenities: string[]; features: string[] }> = {
  double: {
    capacity: 2,
    maxExtraBeds: 2,
    basePrice: 3500,
    amenities: ['AC', 'Toiletries', 'Hot Water', 'Room Service'],
    features: ['Queen Bed', 'Twin Extra Beds', 'Shower', 'Attached Toilets']
  },
  luxury_suite: {
    capacity: 4,
    maxExtraBeds: 2,
    basePrice: 8500,
    amenities: ['AC', 'Premium Toiletries', 'Hot Water', '24/7 Butler Service', 'Mini Bar', 'Private Jacuzzi', 'Fireplace', 'Smart TV', 'Premium WiFi', 'Coffee Machine'],
    features: ['King Size Bed', 'Living Area', 'Private Deck', 'Panoramic Windows', 'Rain Shower', 'Bathtub', 'Walk-in Closet', 'Premium Bedding']
  },
  dormitory: {
    capacity: 10,
    maxExtraBeds: 0,
    basePrice: 1200,
    amenities: ['Fan/AC', 'Basic Toiletries', 'Hot Water', 'Locker Storage', 'Common Area', 'Shared Kitchen Access'],
    features: ['10 Single Bunk Beds', 'Shared Bathrooms', 'Reading Lights', 'Power Outlets', 'Common Lounge']
  }
};

const getDefaultFormData = (type: RoomType = 'double') => ({
  name: '',
  type,
  description: '',
  capacity: roomTypePresets[type].capacity,
  maxExtraBeds: roomTypePresets[type].maxExtraBeds,
  basePrice: roomTypePresets[type].basePrice,
  amenities: [...roomTypePresets[type].amenities],
  features: [...roomTypePresets[type].features],
  images: ['https://source.unsplash.com/random/800x600?tent=luxury'],
  status: 'available' as const
});

const NewRoomDialog = ({ isOpen, onOpenChange, onCreateRoom }: NewRoomDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(getDefaultFormData());
  const [newAmenity, setNewAmenity] = useState('');
  const [newFeature, setNewFeature] = useState('');

  const maxCapacity = formData.capacity + formData.maxExtraBeds;

  const handleRoomTypeChange = (type: RoomType) => {
    const preset = roomTypePresets[type];
    setFormData(prev => ({
      ...prev,
      type,
      capacity: preset.capacity,
      maxExtraBeds: preset.maxExtraBeds,
      basePrice: preset.basePrice,
      amenities: [...preset.amenities],
      features: [...preset.features]
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseInt(value, 10) || 0 }));
  };

  const handleAddAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const handleAddFeature = () => {
    if (newFeature.trim() && !formData.features.includes(newFeature.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const handleRemoveFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter(f => f !== feature)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || formData.capacity < 1 || formData.basePrice < 100) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields with valid values",
        variant: "destructive"
      });
      return;
    }
    
    onCreateRoom(formData);
    onOpenChange(false);
    setFormData(getDefaultFormData());
    
    toast({
      title: "Room Created",
      description: `${formData.name} has been created successfully.`
    });
  };

  const getRoomTypeIcon = (type: RoomType) => {
    switch (type) {
      case 'luxury_suite': return <Crown className="h-4 w-4" />;
      case 'dormitory': return <Users className="h-4 w-4" />;
      default: return <Tent className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getRoomTypeIcon(formData.type)}
            Create New Room
          </DialogTitle>
          <DialogDescription>
            Add a new room/tent to your property. Select the room type to get started.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Room Type Selector */}
          <div className="space-y-2">
            <Label>Room Type*</Label>
            <Select value={formData.type} onValueChange={(v) => handleRoomTypeChange(v as RoomType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="double">
                  <div className="flex items-center gap-2">
                    <Tent className="h-4 w-4" />
                    Standard Tent
                  </div>
                </SelectItem>
                <SelectItem value="luxury_suite">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Luxury Suite
                  </div>
                </SelectItem>
                <SelectItem value="dormitory">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Dormitory
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Room Name*</Label>
              <Input 
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={formData.type === 'dormitory' ? 'e.g., Forest Dormitory' : 'e.g., Tent 107'}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="basePrice">Base Price (₹/night)*</Label>
              <Input 
                id="basePrice"
                name="basePrice"
                type="number"
                min="100"
                value={formData.basePrice}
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
                <Label htmlFor="capacity">Base Capacity*</Label>
                <Input 
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  max={formData.type === 'dormitory' ? 20 : 6}
                  value={formData.capacity}
                  onChange={handleNumberChange}
                  required
                />
                <p className="text-xs text-muted-foreground">Standard pax</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxExtraBeds">Extra Beds</Label>
                <Input 
                  id="maxExtraBeds"
                  name="maxExtraBeds"
                  type="number"
                  min="0"
                  max={formData.type === 'dormitory' ? 0 : 4}
                  value={formData.maxExtraBeds}
                  onChange={handleNumberChange}
                  disabled={formData.type === 'dormitory'}
                />
                <p className="text-xs text-muted-foreground">Additional guests</p>
              </div>

              <div className="space-y-2">
                <Label>Max Capacity</Label>
                <div className="h-9 px-3 py-2 rounded-md border bg-background flex items-center">
                  <span className="font-semibold text-primary">{maxCapacity}</span>
                  <span className="text-muted-foreground ml-1">guests</span>
                </div>
                <p className="text-xs text-muted-foreground">Total allowed</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description*</Label>
            <Textarea 
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the room and its unique features..."
              rows={3}
              required
            />
          </div>
          
          <div className="space-y-3">
            <Label>Amenities</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.amenities.map((amenity) => (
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
              {formData.features.map((feature) => (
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
            <Button type="submit">Create Room</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NewRoomDialog;