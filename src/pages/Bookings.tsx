
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BookingsPage from './bookings/BookingsPage';
import BookingArchive from '@/components/bookings/BookingArchive';

const Bookings = () => {
  const [activeTab, setActiveTab] = useState('current');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="current">Current Bookings</TabsTrigger>
        <TabsTrigger value="archive">Booking Archive</TabsTrigger>
      </TabsList>
      
      <TabsContent value="current">
        <BookingsPage />
      </TabsContent>
      
      <TabsContent value="archive">
        <BookingArchive />
      </TabsContent>
    </Tabs>
  );
};

export default Bookings;
