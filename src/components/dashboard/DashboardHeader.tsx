import { Button } from "@/components/ui/button";
import { Calendar, Sparkles } from "lucide-react";

interface DashboardHeaderProps {
  onNewBooking: () => void;
}

const DashboardHeader = ({ onNewBooking }: DashboardHeaderProps) => {
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';
  
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-secondary p-6 text-primary-foreground shadow-xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
      
      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-300" />
            <span className="text-sm font-medium text-primary-foreground/80">{greeting}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-primary-foreground/80">
            Here's an overview of your property today.
          </p>
        </div>
        <Button 
          onClick={onNewBooking}
          className="bg-white text-primary hover:bg-white/90 shadow-lg"
        >
          <Calendar className="h-4 w-4 mr-2" />
          New Booking
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;