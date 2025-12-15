
import React from 'react';
import { getAllRooms } from '@/data';

const CalendarLegend = () => {
  const rooms = getAllRooms() || [];
  
  return (
    <div className="p-2 border-t mt-4">
      <h3 className="text-sm font-medium mb-2">Tents:</h3>
      <div className="flex flex-wrap gap-3">
        {rooms.map((room, index) => {
          // Generate a unique color for each tent
          const colorOptions = [
            'bg-blue-100 text-blue-800 border-blue-300',
            'bg-green-100 text-green-800 border-green-300',
            'bg-purple-100 text-purple-800 border-purple-300',
            'bg-amber-100 text-amber-800 border-amber-300',
            'bg-rose-100 text-rose-800 border-rose-300',
            'bg-cyan-100 text-cyan-800 border-cyan-300',
          ];
          
          const colorClass = colorOptions[index % colorOptions.length];
          
          return (
            <div key={room.id} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded-sm ${colorClass.split(' ')[0]} border`}></div>
              <span className="text-xs">{room.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarLegend;
