
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface BookingsHeaderProps {
  onNewBooking: () => void;
}

const BookingsHeader = ({ onNewBooking }: BookingsHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bookings</h1>
        <p className="text-muted-foreground">View and manage all your property bookings.</p>
      </div>
      <Button className="flex items-center gap-2" onClick={onNewBooking}>
        <Plus className="h-4 w-4" />
        <span>New Booking</span>
      </Button>
    </div>
  );
};

export default BookingsHeader;
