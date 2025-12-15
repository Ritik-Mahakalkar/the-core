
import { Badge } from "@/components/ui/badge";
import { Bath, Coffee, Tv, Wifi, AirVent, Droplets } from "lucide-react";

interface RoomAmenityBadgesProps {
  amenities: string[];
  maxDisplay?: number;
}

const RoomAmenityBadges = ({ amenities, maxDisplay = 6 }: RoomAmenityBadgesProps) => {
  const getAmenityIcon = (amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('bath') || amenityLower.includes('shower')) return <Bath className="h-3 w-3" />;
    if (amenityLower.includes('ac')) return <AirVent className="h-3 w-3" />;
    if (amenityLower.includes('water')) return <Droplets className="h-3 w-3" />;
    if (amenityLower.includes('coffee')) return <Coffee className="h-3 w-3" />;
    return null;
  };

  return (
    <div className="flex flex-wrap gap-1 mb-2">
      {amenities.slice(0, maxDisplay).map((amenity, index) => (
        <Badge key={index} variant="outline" className="flex items-center gap-1 text-xs">
          {getAmenityIcon(amenity)}
          {amenity}
        </Badge>
      ))}
      {amenities.length > maxDisplay && (
        <Badge variant="outline" className="text-xs">
          +{amenities.length - maxDisplay} more
        </Badge>
      )}
    </div>
  );
};

export default RoomAmenityBadges;
