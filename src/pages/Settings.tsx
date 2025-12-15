
import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getSettings } from "@/data";
import { PropertySettingsForm } from "@/components/settings/PropertySettings";
import { BookingSettingsForm } from "@/components/settings/BookingSettings";
import { NotificationSettingsForm } from "@/components/settings/NotificationSettings";
import { SecuritySettingsForm } from "@/components/settings/SecuritySettings";
import { SeasonPricingSettings } from "@/components/settings/SeasonPricingSettings";
import { TooltipProvider } from "@/components/ui/tooltip";

const SettingsPage = () => {
  const [settings, setSettings] = useState(getSettings());
  
  useEffect(() => {
    // Refresh settings when component mounts
    setSettings(getSettings());
    
    // Listen for settings updates
    const handleSettingsUpdate = () => {
      setSettings(getSettings());
    };
    
    window.addEventListener('settingsUpdated', handleSettingsUpdate);
    
    return () => {
      window.removeEventListener('settingsUpdated', handleSettingsUpdate);
    };
  }, []);
  
  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your application settings and preferences.
          </p>
        </div>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general" className="space-y-4">
            <PropertySettingsForm initialSettings={settings.property} />
            <BookingSettingsForm initialSettings={settings.booking} />
          </TabsContent>
          
          <TabsContent value="pricing" className="space-y-4">
            <SeasonPricingSettings />
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-4">
            <NotificationSettingsForm initialSettings={settings.notification} />
          </TabsContent>
          
          <TabsContent value="security" className="space-y-4">
            <SecuritySettingsForm />
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
};

export default SettingsPage;
