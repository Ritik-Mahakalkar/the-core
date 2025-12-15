
import { Booking, getRoomById } from '@/data';
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, UserRound } from "lucide-react";
import BookingItem from './BookingItem';
import { Badge } from "@/components/ui/badge";

interface BookingListProps {
  bookings: Booking[];
  selectedRoomId?: string;
  onDelete: (id: string) => void;
  onView: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onExport: () => void;
}

const BookingList = ({ 
  bookings, 
  selectedRoomId, 
  onDelete, 
  onView, 
  onEdit, 
  onExport 
}: BookingListProps) => {
  // Count bookings by creator
  const creatorCounts: Record<string, number> = {};
  bookings.forEach(booking => {
    if (booking.createdBy) {
      creatorCounts[booking.createdBy] = (creatorCounts[booking.createdBy] || 0) + 1;
    }
  });

  return (
    <Card>
      <CardHeader className="p-4 pb-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              {selectedRoomId 
                ? `Bookings for ${getRoomById(selectedRoomId)?.name || 'Selected Room'}`
                : 'All Bookings'
              }
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={onExport}>
                Export
              </Button>
              <Button size="sm" variant="ghost">
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
          
          {/* Display booking creator information */}
          {Object.keys(creatorCounts).length > 0 && (
            <div className="flex flex-wrap gap-2 items-center text-xs text-muted-foreground">
              <UserRound className="h-3 w-3" />
              <span>Created by:</span>
              {Object.entries(creatorCounts).map(([creator, count]) => (
                <Badge key={creator} variant="outline" className="text-xs py-0">
                  {creator} ({count})
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {bookings.length > 0 ? (
          <div>
            {bookings.map((booking) => (
              <BookingItem 
                key={booking.id} 
                booking={booking} 
                onDelete={onDelete}
                onView={onView}
                onEdit={onEdit}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            No bookings matching your criteria were found.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingList;
