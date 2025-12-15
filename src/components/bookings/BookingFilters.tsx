
import { useState } from 'react';
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarIcon } from "lucide-react";
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Booking } from '@/data';

interface BookingFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  status: Booking['status'] | 'all';
  setStatus: (status: Booking['status'] | 'all') => void;
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  selectedRoomId: string | undefined;
  onClearFilters: () => void;
}

const BookingFilters = ({
  searchTerm,
  setSearchTerm,
  status,
  setStatus,
  date,
  setDate,
  selectedRoomId,
  onClearFilters
}: BookingFiltersProps) => {
  
  const handleClearDate = () => {
    setDate(undefined);
  };

  const hasActiveFilters = searchTerm || date || status !== 'all' || selectedRoomId;
  
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search bookings..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 min-w-[150px] justify-start"
            >
              <CalendarIcon className="h-4 w-4" />
              {date ? format(date, "MMM d, yyyy") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <div className="p-2 flex justify-between items-center border-b">
              <span className="text-sm font-medium">Filter by date</span>
              {date && (
                <Button variant="ghost" size="sm" onClick={handleClearDate}>
                  Clear
                </Button>
              )}
            </div>
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => setDate(newDate)}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
        
        <Filter className="h-4 w-4 text-muted-foreground ml-2" />
        <Tabs value={status} onValueChange={(value) => setStatus(value as Booking['status'] | 'all')}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="confirmed_paid">Confirmed (Paid)</TabsTrigger>
            <TabsTrigger value="confirmed_unpaid">Confirmed (Unpaid)</TabsTrigger>
            <TabsTrigger value="checked_in">Checked In</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {hasActiveFilters && (
          <Button size="sm" variant="ghost" onClick={onClearFilters}>
            Clear Filters
          </Button>
        )}
      </div>
    </div>
  );
};

export default BookingFilters;
