
// Local Storage Helper Functions
export const saveToLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error("Error saving to localStorage", e);
    return false;
  }
};

export const getFromLocalStorage = (key: string) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.error("Error getting from localStorage", e);
    return null;
  }
};

// Helper functions to save and load data from local storage
export const saveRoomsToStorage = (updatedRooms: any[]) => {
  localStorage.setItem('rooms', JSON.stringify(updatedRooms));
};

export const getRoomsFromStorage = () => {
  const storedRooms = localStorage.getItem('rooms');
  if (storedRooms) {
    try {
      return JSON.parse(storedRooms);
    } catch (e) {
      console.error('Error parsing stored rooms:', e);
      return [];
    }
  }
  return [];
};
