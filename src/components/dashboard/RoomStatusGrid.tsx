import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DoorClosed, Key, Clock, Crown, Users, Tent } from "lucide-react";
import { Room } from "@/data/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAllBookings } from "@/data";
import { Badge } from "@/components/ui/badge";

interface RoomStatusGridProps {
  rooms: Room[];
}

const RoomStatusGrid = ({ rooms }: RoomStatusGridProps) => {
  const navigate = useNavigate();
  const [checkedInRoomIds, setCheckedInRoomIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchCheckedInRooms = async () => {
      try {
        const bookings = await getAllBookings();
        const roomIds = bookings
          .filter(booking => booking.status === 'checked_in')
          .map(booking => booking.roomId);
        setCheckedInRoomIds(roomIds);
      } catch (error) {
        console.error("Error fetching checked-in bookings:", error);
      }
    };
    
    fetchCheckedInRooms();
    const intervalId = setInterval(fetchCheckedInRooms, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const handleRoomClick = (roomId: string) => {
    navigate("/rooms", { state: { selectedRoomId: roomId } });
  };

  const getRoomDisplayStatus = (room: Room): 'occupied' | 'available' | 'maintenance' => {
    if (checkedInRoomIds.includes(room.id) || room.status === 'occupied') {
      return 'occupied';
    }
    return room.status;
  };

  const getRoomTypeIcon = (type: string) => {
    switch (type) {
      case 'luxury_suite':
        return <Crown className="h-4 w-4" />;
      case 'dormitory':
        return <Users className="h-4 w-4" />;
      default:
        return <Tent className="h-4 w-4" />;
    }
  };

  const getRoomTypeLabel = (type: string) => {
    switch (type) {
      case 'luxury_suite':
        return 'Luxury Suite';
      case 'dormitory':
        return 'Dormitory';
      default:
        return 'Standard Tent';
    }
  };

  const getRoomTypeColor = (type: string) => {
    switch (type) {
      case 'luxury_suite':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'dormitory':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusStyles = (status: 'occupied' | 'available' | 'maintenance') => {
    switch (status) {
      case 'occupied':
        return "bg-gradient-to-br from-red-50 to-red-100/50 border-red-200 hover:border-red-300";
      case 'available':
        return "bg-gradient-to-br from-green-50 to-green-100/50 border-green-200 hover:border-green-300";
      default:
        return "bg-gradient-to-br from-yellow-50 to-yellow-100/50 border-yellow-200 hover:border-yellow-300";
    }
  };

  // Group rooms by type
  const standardRooms = rooms.filter(r => r.type === 'double');
  const luxuryRooms = rooms.filter(r => r.type === 'luxury_suite');
  const dormitoryRooms = rooms.filter(r => r.type === 'dormitory');

  const RoomGrid = ({ roomList, title }: { roomList: Room[], title: string }) => (
    <>
      {roomList.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {roomList.map((room) => {
              const displayStatus = getRoomDisplayStatus(room);
              const maxCapacity = room.capacity + room.maxExtraBeds;
              
              return (
                <Tooltip key={room.id}>
                  <TooltipTrigger asChild>
                    <div
                      onClick={() => handleRoomClick(room.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer hover:shadow-lg transition-all duration-200 ${getStatusStyles(displayStatus)}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg ${getRoomTypeColor(room.type)}`}>
                            {getRoomTypeIcon(room.type)}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{room.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Max {maxCapacity} guests
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant="outline" 
                          className={`text-[10px] ${
                            displayStatus === 'occupied' 
                              ? 'bg-red-100 text-red-700 border-red-200'
                              : displayStatus === 'available'
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                          }`}
                        >
                          {displayStatus === 'occupied' ? (
                            <DoorClosed className="h-3 w-3 mr-1" />
                          ) : displayStatus === 'available' ? (
                            <Key className="h-3 w-3 mr-1" />
                          ) : (
                            <Clock className="h-3 w-3 mr-1" />
                          )}
                          {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                        </Badge>
                        <span className="text-xs font-medium text-muted-foreground">
                          ₹{room.basePrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="p-3">
                    <div className="space-y-1">
                      <p className="font-semibold">{room.name}</p>
                      <p className="text-xs">{getRoomTypeLabel(room.type)}</p>
                      <p className="text-xs">Base capacity: {room.capacity} | Extra beds: {room.maxExtraBeds}</p>
                      <p className="text-xs font-medium">Max capacity: {maxCapacity} guests</p>
                      <p className="text-xs">₹{room.basePrice.toLocaleString()}/night</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      )}
    </>
  );

  return (
    <Card className="md:col-span-7 border-0 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">Room Status</CardTitle>
            <CardDescription>Overview of all accommodations</CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
              Available
            </Badge>
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
              <div className="w-2 h-2 rounded-full bg-red-500 mr-1.5" />
              Occupied
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <RoomGrid roomList={standardRooms} title="Standard Tents" />
        <RoomGrid roomList={luxuryRooms} title="Luxury Suites" />
        <RoomGrid roomList={dormitoryRooms} title="Dormitories" />
      </CardContent>
    </Card>
  );
};

export default RoomStatusGrid;