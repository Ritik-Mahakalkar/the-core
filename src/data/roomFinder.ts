
import { Room } from './types';
import { getAllRooms } from './roomService';

// Helper function to get room by ID
export const getRoomById = (id: string): Room | undefined => {
  return getAllRooms().find(room => room.id === id);
};

// Helper function to get rooms by status
export const getRoomsByStatus = (status: 'available' | 'occupied' | 'maintenance'): Room[] => {
  return getAllRooms().filter(room => room.status === status);
};
