import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Room, RoomType } from '@/data/types';
import { Trash2, Users, Edit, Crown, Tent, BedDouble } from "lucide-react";
import RoomAmenityBadges from './RoomAmenityBadges';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface RoomCardProps {
  room: Room;
  onDelete: (id: string) => void;
  onViewDetails: (room: Room) => void;
  onAddBooking: (room: Room) => void;
  onEditRoom: (room: Room) => void;
}

const RoomCard = ({ room, onDelete, onViewDetails, onAddBooking, onEditRoom }: RoomCardProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const statusColor = {
    available: 'bg-green-100 text-green-800 border-green-200',
    occupied: 'bg-red-100 text-red-800 border-red-200',
    maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  }[room.status];

  const getRoomTypeInfo = (type: RoomType) => {
    switch (type) {
      case 'luxury_suite':
        return { icon: Crown, label: 'Luxury Suite', color: 'bg-amber-100 text-amber-800' };
      case 'dormitory':
        return { icon: BedDouble, label: 'Dormitory', color: 'bg-blue-100 text-blue-800' };
      default:
        return { icon: Tent, label: 'Standard Tent', color: 'bg-green-100 text-green-800' };
    }
  };

  const typeInfo = getRoomTypeInfo(room.type);
  const TypeIcon = typeInfo.icon;
  const maxCapacity = room.capacity + room.maxExtraBeds;

  const defaultImages = {
    double: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=2070',
    luxury_suite: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=2070',
    dormitory: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=2070'
  };

  const imageUrl = room.images && room.images.length > 0 && !room.images[0].includes('unsplash.com/random') ? 
    room.images[0] : defaultImages[room.type];

  const handleDelete = () => {
    onDelete(room.id);
    setIsDeleteDialogOpen(false);
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <div className="h-48 w-full relative">
          <img 
            src={imageUrl} 
            alt={room.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 left-2">
            <Badge className={`${typeInfo.color} border-0 flex items-center gap-1`}>
              <TypeIcon className="h-3 w-3" />
              {typeInfo.label}
            </Badge>
          </div>
          <div className={`absolute top-2 right-2 px-2 py-1 rounded-md text-xs font-medium ${statusColor}`}>
            {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
          </div>
        </div>
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">{room.name}</CardTitle>
              <CardDescription className="flex items-center gap-1 mt-1">
                <Users className="h-3.5 w-3.5" />
                <span>Max {maxCapacity} guests</span>
                {room.maxExtraBeds > 0 && (
                  <span className="text-xs">({room.capacity} + {room.maxExtraBeds} extra)</span>
                )}
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-primary">₹{room.basePrice.toLocaleString()}</div>
              <span className="text-xs text-muted-foreground">/night</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 pb-2">
          <RoomAmenityBadges amenities={room.amenities || []} maxDisplay={4} />
        </CardContent>
        <CardFooter className="p-4 pt-2 flex gap-2">
          <Button 
            size="sm" 
            variant="default" 
            className="flex-1"
            onClick={() => onViewDetails(room)}
          >
            View
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={() => onEditRoom(room)}
          >
            <Edit className="h-3.5 w-3.5 mr-1" />
            Edit
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            className="px-2" 
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </CardFooter>
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this room?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {room.name}
              and remove the data from our servers.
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

export default RoomCard;