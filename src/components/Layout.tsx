import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export function Layout({ children, className }: { children: React.ReactNode; className?: string }) {
  const isMobile = useIsMobile();
  
  return (
    <div className="flex h-screen w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop header with sidebar trigger */}
        {!isMobile && (
          <header className="h-14 flex items-center px-4 border-b bg-background/80 backdrop-blur-sm">
            <SidebarTrigger />
          </header>
        )}
        
        <main className={cn(
          "flex-1 overflow-auto",
          isMobile && "pb-20", // Space for bottom nav
          className
        )}>
          <div className="p-3 md:p-6">
            {children}
          </div>
        </main>
      </div>
      
      {/* Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  );
}
