
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import StatCards from './StatCards';
import RoomStatusGrid from './RoomStatusGrid';
import TodayActivities from './TodayActivities';
import RecentBookings from './RecentBookings';
import MultiMonthCalendar from '@/components/MultiMonthCalendar';
import { DashboardStats, Room, Booking } from '@/data/types';
import { getAllRooms, getRoomById, getAllBookings } from '@/data';
import { useNavigate } from 'react-router-dom';

interface DashboardTabsProps {
  stats: DashboardStats;
  recentBookings: Booking[];
  onTabChange: (value: string) => void;
  loading?: boolean;
  rooms?: Room[];
  bookings?: Booking[];
}

const DashboardTabs = ({ stats, recentBookings, onTabChange, loading = false, rooms, bookings = [] }: DashboardTabsProps) => {
  const navigate = useNavigate();
  
  const handleRoomClick = (roomId: string) => {
    navigate('/rooms', { state: { selectedRoomId: roomId } });
  };
  
  return (
    <TooltipProvider>
      <Tabs defaultValue="overview" className="space-y-4" onValueChange={onTabChange}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <StatCards stats={stats} />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <RoomStatusGrid 
              rooms={rooms || getAllRooms()} 
            />
            <TodayActivities 
              bookings={bookings} 
              getRoomById={getRoomById} 
              loading={loading}
            />
          </div>
        </TabsContent>
        
        <TabsContent value="bookings" className="space-y-4">
          <RecentBookings 
            bookings={recentBookings} 
            getRoomById={getRoomById}
            loading={loading}
          />
        </TabsContent>
        
        <TabsContent value="calendar" className="space-y-4">
          <MultiMonthCalendar />
        </TabsContent>
      </Tabs>
    </TooltipProvider>
  );
};

export default DashboardTabs;
