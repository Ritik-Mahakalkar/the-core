
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { NotificationSettings, saveNotificationSettings } from "@/data";
import { useToast } from "@/hooks/use-toast";

interface NotificationSettingsProps {
  initialSettings: NotificationSettings;
}

export const NotificationSettingsForm = ({ initialSettings }: NotificationSettingsProps) => {
  const { toast } = useToast();
  const [notificationSettings, setNotificationSettings] = useState(initialSettings);

  // Handle switch changes for notification settings
  const handleNotificationSwitchChange = (checked: boolean, id: string) => {
    const fieldName = id.replace('notification-', '');
    setNotificationSettings(prev => ({
      ...prev,
      [fieldName]: checked
    }));
  };

  // Save notification settings
  const saveNotificationChanges = () => {
    if (saveNotificationSettings(notificationSettings)) {
      toast({
        title: "Success",
        description: "Notification preferences saved successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save notification preferences",
        variant: "destructive"
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>
          Configure how you receive notifications and alerts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notification-newBookingNotifications">New Booking Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive alerts when new bookings are made
              </p>
            </div>
            <Switch 
              id="notification-newBookingNotifications"
              checked={notificationSettings.newBookingNotifications}
              onCheckedChange={(checked) => handleNotificationSwitchChange(checked, "notification-newBookingNotifications")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notification-upcomingCheckInReminders">Upcoming Check-in Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get reminders for upcoming guest check-ins
              </p>
            </div>
            <Switch 
              id="notification-upcomingCheckInReminders"
              checked={notificationSettings.upcomingCheckInReminders}
              onCheckedChange={(checked) => handleNotificationSwitchChange(checked, "notification-upcomingCheckInReminders")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notification-paymentNotifications">Payment Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Alerts for new payments and pending balances
              </p>
            </div>
            <Switch 
              id="notification-paymentNotifications"
              checked={notificationSettings.paymentNotifications}
              onCheckedChange={(checked) => handleNotificationSwitchChange(checked, "notification-paymentNotifications")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notification-maintenanceAlerts">Maintenance Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified about room maintenance issues
              </p>
            </div>
            <Switch 
              id="notification-maintenanceAlerts"
              checked={notificationSettings.maintenanceAlerts}
              onCheckedChange={(checked) => handleNotificationSwitchChange(checked, "notification-maintenanceAlerts")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notification-systemUpdates">System Updates</Label>
              <p className="text-sm text-muted-foreground">
                Receive notifications about system updates and maintenance
              </p>
            </div>
            <Switch 
              id="notification-systemUpdates"
              checked={notificationSettings.systemUpdates}
              onCheckedChange={(checked) => handleNotificationSwitchChange(checked, "notification-systemUpdates")}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={saveNotificationChanges}>Save Preferences</Button>
      </CardFooter>
    </Card>
  );
};
