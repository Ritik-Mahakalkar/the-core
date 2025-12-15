import { useState } from "react";
import { Home, CalendarDays, DoorOpen, Menu, CreditCard, Users, BarChart3, Package, Settings, LogOut } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const mainNavItems = [
  { to: "/", icon: Home, label: "Dashboard" },
  { to: "/bookings", icon: CalendarDays, label: "Bookings" },
  { to: "/rooms", icon: DoorOpen, label: "Rooms" },
];

const moreMenuItems = [
  { to: "/payments", icon: CreditCard, label: "Payments", adminOnly: true },
  { to: "/users", icon: Users, label: "Users", adminOnly: true },
  { to: "/reports", icon: BarChart3, label: "Reports", adminOnly: true },
  { to: "/inventory", icon: Package, label: "Inventory", adminOnly: true },
  { to: "/settings", icon: Settings, label: "Settings", adminOnly: false },
];

export function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const isStaff = currentUser?.role === "staff";

  const handleNavClick = (to: string) => {
    navigate(to);
    setIsMoreOpen(false);
  };

  const handleLogout = async () => {
    setIsMoreOpen(false);
    await logout();
    navigate("/auth");
  };

  const filteredMoreItems = moreMenuItems.filter(
    (item) => !item.adminOnly || !isStaff
  );

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-sidebar border-t border-sidebar-border backdrop-blur-lg">
        <div className="flex items-center justify-around h-16 px-2">
          {mainNavItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all duration-200",
                  isActive
                    ? "text-sidebar-primary-foreground bg-sidebar-primary/20"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "scale-110")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}
          
          {/* More Menu Button */}
          <button
            onClick={() => setIsMoreOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all duration-200",
              isMoreOpen
                ? "text-sidebar-primary-foreground bg-sidebar-primary/20"
                : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            )}
          >
            <Menu className="h-5 w-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
        {/* Safe area for devices with home indicators */}
        <div className="h-safe-area-inset-bottom bg-sidebar" />
      </nav>

      {/* More Menu Sheet */}
      <Sheet open={isMoreOpen} onOpenChange={setIsMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl bg-sidebar border-sidebar-border">
          <SheetHeader className="text-left pb-2">
            <SheetTitle className="text-sidebar-foreground">Menu</SheetTitle>
          </SheetHeader>
          
          <div className="flex flex-col gap-1 py-2">
            {filteredMoreItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <button
                  key={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left",
                    isActive
                      ? "bg-sidebar-primary/20 text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          <Separator className="my-2 bg-sidebar-border" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left w-full text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Logout</span>
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}
