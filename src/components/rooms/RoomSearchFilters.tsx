import { Input } from '@/components/ui/input';
import { Search, Filter, Tent, Crown, Users } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoomType } from '@/data/types';

interface RoomSearchFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  roomType: RoomType | 'all';
  onRoomTypeChange: (type: RoomType | 'all') => void;
}

const RoomSearchFilters = ({ searchTerm, onSearchChange, roomType, onRoomTypeChange }: RoomSearchFiltersProps) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search rooms..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Tabs value={roomType} onValueChange={(value) => onRoomTypeChange(value as RoomType | 'all')}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="double" className="flex items-center gap-1">
              <Tent className="h-3.5 w-3.5" />
              Tents
            </TabsTrigger>
            <TabsTrigger value="luxury_suite" className="flex items-center gap-1">
              <Crown className="h-3.5 w-3.5" />
              Luxury
            </TabsTrigger>
            <TabsTrigger value="dormitory" className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              Dorms
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
};

export default RoomSearchFilters;
