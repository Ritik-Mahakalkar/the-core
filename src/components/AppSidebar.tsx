import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import {
  Home,
  Users,
  Key,
  CalendarDays,
  DollarSign,
  Settings,
  LogOut,
  User,
  BarChart3,
  Package,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

interface SidebarLinkProps {
  to: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
}

const SidebarLink = ({ to, icon: Icon, label, active }: SidebarLinkProps) => {
  const { setOpenMobile, isMobile } = useSidebar();
  
  const handleClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };
  
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild className={cn(active && "bg-sidebar-accent")}>
        <Link to={to} className="flex items-center gap-3" onClick={handleClick}>
          <Icon className="h-5 w-5" />
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};

export function AppSidebar() {
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  return (
    <Sidebar className="border-r-0">
      <SidebarHeader className="px-4 md:px-5 py-5 md:py-6">
        <div className="flex items-center gap-3">
          <div className="bg-sidebar-primary/20 rounded-lg p-2">
            <Key className="h-5 w-5 md:h-6 md:w-6 text-sidebar-primary" />
          </div>
          <div>
            <h1 className="text-base md:text-lg font-bold text-sidebar-foreground tracking-tight">The Core</h1>
            <p className="text-[10px] text-sidebar-foreground/60 uppercase tracking-widest">Manager</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2">
        <SidebarMenu>
          <SidebarLink 
            to="/" 
            icon={Home} 
            label="Dashboard" 
            active={location.pathname === '/'} 
          />
          <SidebarLink 
            to="/rooms" 
            icon={Key} 
            label="Rooms" 
            active={location.pathname.startsWith('/rooms')} 
          />
          <SidebarLink 
            to="/bookings" 
            icon={CalendarDays} 
            label="Bookings" 
            active={location.pathname.startsWith('/bookings')} 
          />
          {/* Hide Payments for staff users */}
          {currentUser?.role !== 'staff' && (
            <SidebarLink 
              to="/payments" 
              icon={DollarSign} 
              label="Payments" 
              active={location.pathname.startsWith('/payments')} 
            />
          )}
          {/* Hide Users for staff users */}
          {currentUser?.role !== 'staff' && (
            <SidebarLink 
              to="/users" 
              icon={Users} 
              label="Users" 
              active={location.pathname.startsWith('/users')} 
            />
          )}
          {/* Hide Reports for staff users */}
          {currentUser?.role !== 'staff' && (
            <SidebarLink 
              to="/reports" 
              icon={BarChart3} 
              label="Reports" 
              active={location.pathname.startsWith('/reports')} 
            />
          )}
          {currentUser?.role !== 'staff' && (
            <SidebarLink 
              to="/inventory" 
              icon={Package} 
              label="Inventory" 
              active={location.pathname.startsWith('/inventory')} 
            />
          )}
          <SidebarLink 
            to="/settings" 
            icon={Settings} 
            label="Settings" 
            active={location.pathname.startsWith('/settings')} 
          />
        </SidebarMenu>
      </SidebarContent>
      
      <SidebarFooter className="mt-auto p-3 md:p-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-sidebar-accent/50 text-sidebar-foreground">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sidebar-primary/30 to-sidebar-primary/10 flex items-center justify-center ring-2 ring-sidebar-primary/20">
            <User className="h-4 w-4 text-sidebar-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{currentUser?.name || 'User'}</p>
            <p className="text-xs text-sidebar-foreground/60 capitalize">{currentUser?.role || 'Staff'}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent p-2 rounded-lg"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
