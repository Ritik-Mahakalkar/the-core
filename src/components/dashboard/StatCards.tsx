import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, LogIn, LogOut, IndianRupee, MessageCircle, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface StatCardsProps {
  stats: {
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
    upcomingCheckIns: number;
    upcomingCheckOuts: number;
    totalRevenue: number;
    pendingPayments: number;
    pendingEnquiries?: number;
  };
}

const StatCards = ({ stats }: StatCardsProps) => {
  const { currentUser } = useAuth();
  const isStaff = currentUser?.role === 'staff';

  const occupancyRate = stats.totalRooms > 0 
    ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100) 
    : 0;

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 ${isStaff ? 'lg:grid-cols-4' : 'lg:grid-cols-5'} gap-4`}>
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
        <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full -mr-10 -mt-10" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-primary">Total Rooms</CardTitle>
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Home className="h-5 w-5 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{stats.totalRooms}</div>
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              {stats.availableRooms} available
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              {stats.occupiedRooms} occupied
            </span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
        <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-full -mr-10 -mt-10" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-green-700">Check-ins Today</CardTitle>
          <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <LogIn className="h-5 w-5 text-green-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{stats.upcomingCheckIns}</div>
          <p className="text-xs text-muted-foreground mt-2">
            Guests checking in after 1PM IST
          </p>
        </CardContent>
      </Card>
      
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-orange-500/10 via-orange-500/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
        <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-full -mr-10 -mt-10" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-orange-700">Check-outs Today</CardTitle>
          <div className="h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center">
            <LogOut className="h-5 w-5 text-orange-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{stats.upcomingCheckOuts}</div>
          <p className="text-xs text-muted-foreground mt-2">
            Guests departing today
          </p>
        </CardContent>
      </Card>
      
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
        <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full -mr-10 -mt-10" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-purple-700">Pending Enquiries</CardTitle>
          <div className="h-10 w-10 rounded-full bg-purple-500/20 flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-purple-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{stats.pendingEnquiries || 0}</div>
          <p className="text-xs text-muted-foreground mt-2">
            Awaiting confirmation
          </p>
        </CardContent>
      </Card>
      
      {!isStaff ? (
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-secondary/10 via-secondary/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-20 h-20 bg-secondary/10 rounded-full -mr-10 -mt-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-secondary">Total Revenue</CardTitle>
            <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center">
              <IndianRupee className="h-5 w-5 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">₹{stats.totalRevenue.toLocaleString()}</div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-amber-600" />
              <span className="text-xs text-amber-600 font-medium">
                ₹{stats.pendingPayments.toLocaleString()} pending
              </span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/10 rounded-full -mr-10 -mt-10" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-amber-700">Pending Payments</CardTitle>
            <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center">
              <IndianRupee className="h-5 w-5 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">₹{stats.pendingPayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Awaiting collection
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StatCards;