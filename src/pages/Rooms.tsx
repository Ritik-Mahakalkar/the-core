
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Room, RoomType } from '@/data/types';
import { saveToLocalStorage, getRoomsFromStorage, saveRoomsToStorage } from '@/data/storageUtils';
import { updateRoom } from '@/data/roomService';
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import RoomCard from '@/components/rooms/RoomCard';
import RoomDetailsDialog from '@/components/rooms/RoomDetailsDialog';
import AddBookingDialog from '@/components/rooms/AddBookingDialog';
import EditRoomDialog from '@/components/rooms/EditRoomDialog';
import NewRoomDialog from '@/components/rooms/NewRoomDialog';
import RoomSearchFilters from '@/components/rooms/RoomSearchFilters';
import { addRoom } from '@/data/roomService';

const RoomsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roomType, setRoomType] = useState<RoomType | 'all'>('all');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isAddBookingDialogOpen, setIsAddBookingDialogOpen] = useState(false);
  const [isEditRoomDialogOpen, setIsEditRoomDialogOpen] = useState(false);
  const [isNewRoomDialogOpen, setIsNewRoomDialogOpen] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fixed issue: useEffect must not be called conditionally
  useEffect(() => {
    const fetchRooms = () => {
      const fetchedRooms = getRoomsFromStorage();
      setRooms(fetchedRooms);
    };
    
    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          room.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = roomType === 'all' || room.type === roomType;
    return matchesSearch && matchesType;
  });

  const handleDeleteRoom = (id: string) => {
    const updatedRooms = rooms.filter(room => room.id !== id);
    setRooms(updatedRooms);
    saveRoomsToStorage(updatedRooms);
    toast({
      title: "Room deleted",
      description: "The room has been successfully deleted.",
    });
  };

  const handleViewDetails = (room: Room) => {
    setSelectedRoom(room);
    setIsDetailsDialogOpen(true);
  };

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room);
    setIsEditRoomDialogOpen(true);
  };

  const handleUpdateRoom = (updatedRoom: Room) => {
    updateRoom(updatedRoom);
    setRooms(prevRooms => 
      prevRooms.map(room => room.id === updatedRoom.id ? updatedRoom : room)
    );
  };

  const handleAddBooking = (room: Room) => {
    setSelectedRoom(room);
    setIsAddBookingDialogOpen(true);
  };

  const handleAddNewRoom = () => {
    setIsNewRoomDialogOpen(true);
  };

  const handleCreateRoom = (roomData: Omit<Room, 'id'>) => {
    const newRoom = addRoom(roomData);
    setRooms(prevRooms => [...prevRooms, newRoom]);
    toast({
      title: "Tent Created",
      description: `${newRoom.name} has been created successfully.`,
    });
  };

  const handleCreateBooking = () => {
    setIsAddBookingDialogOpen(false);
    
    if (selectedRoom) {
      navigate("/bookings", { 
        state: { 
          selectedRoomId: selectedRoom.id,
          createBooking: true
        } 
      });
      
      toast({
        title: "Success",
        description: "Redirecting to bookings page for new booking creation.",
      });
    }
  };

  const handleBookRoomFromDetails = () => {
    setIsDetailsDialogOpen(false);
    setIsAddBookingDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rooms</h1>
          <p className="text-muted-foreground">Manage your property rooms and their details.</p>
        </div>
        <Button className="flex items-center gap-2" onClick={handleAddNewRoom}>
          <Plus className="h-4 w-4" />
          <span>Add New Room</span>
        </Button>
      </div>

      <RoomSearchFilters 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        roomType={roomType}
        onRoomTypeChange={setRoomType}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRooms.map((room) => (
          <RoomCard 
            key={room.id} 
            room={room} 
            onDelete={handleDeleteRoom} 
            onViewDetails={handleViewDetails}
            onAddBooking={handleAddBooking}
            onEditRoom={handleEditRoom}
          />
        ))}
        {filteredRooms.length === 0 && (
          <div className="col-span-full p-8 text-center text-muted-foreground">
            No rooms matching your criteria were found.
          </div>
        )}
      </div>

      <RoomDetailsDialog 
        room={selectedRoom}
        isOpen={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        onBookRoom={handleBookRoomFromDetails}
        onEditRoom={() => {
          setIsDetailsDialogOpen(false);
          setIsEditRoomDialogOpen(true);
        }}
      />

      <AddBookingDialog 
        room={selectedRoom}
        isOpen={isAddBookingDialogOpen}
        onOpenChange={setIsAddBookingDialogOpen}
        onCreateBooking={handleCreateBooking}
      />

      <EditRoomDialog
        room={selectedRoom}
        isOpen={isEditRoomDialogOpen}
        onOpenChange={setIsEditRoomDialogOpen}
        onUpdateRoom={handleUpdateRoom}
      />

      <NewRoomDialog
        isOpen={isNewRoomDialogOpen}
        onOpenChange={setIsNewRoomDialogOpen}
        onCreateRoom={handleCreateRoom}
      />
    </div>
  );
};

export default RoomsPage;
