
import { Room } from './types';
import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';
import { generateRooms } from './mockDataGenerator';
import { faker } from '@faker-js/faker';

// Initial mock data
export const rooms: Room[] = generateRooms();

// Helper function to get room details by ID
export const getRoomById = (id: string) => getAllRooms().find(room => room.id === id);

export const getAllRooms = (): Room[] => {
  const storedRooms = getFromLocalStorage('rooms');
  return storedRooms || rooms;
};

export const addRoom = (room: Omit<Room, 'id'>): Room => {
  const newRoom = {
    ...room,
    id: faker.string.uuid(),
  };
  
  const currentRooms = getAllRooms();
  const updatedRooms = [...currentRooms, newRoom];
  saveToLocalStorage('rooms', updatedRooms);
  
  return newRoom;
};

export const updateRoom = (updatedRoom: Room): boolean => {
  const currentRooms = getAllRooms();
  const updatedRooms = currentRooms.map(room => 
    room.id === updatedRoom.id ? updatedRoom : room
  );
  
  return saveToLocalStorage('rooms', updatedRooms);
};

export const deleteRoom = (id: string): boolean => {
  const currentRooms = getAllRooms();
  const updatedRooms = currentRooms.filter(room => room.id !== id);
  
  return saveToLocalStorage('rooms', updatedRooms);
};
