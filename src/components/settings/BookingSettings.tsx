
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { BookingSettings, saveBookingSettings } from "@/data";
import { useToast } from "@/hooks/use-toast";

interface BookingSettingsProps {
  initialSettings: BookingSettings;
}

export const BookingSettingsForm = ({ initialSettings }: BookingSettingsProps) => {
  const { toast } = useToast();
  const [bookingSettings, setBookingSettings] = useState(initialSettings);

  // Handle booking settings change
  const handleBookingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
    const fieldName = id.replace('booking-', '');
    
    if (type === 'number') {
      setBookingSettings(prev => ({
        ...prev,
        [fieldName]: parseInt(value, 10)
      }));
    } else {
      setBookingSettings(prev => ({
        ...prev,
        [fieldName]: value
      }));
    }
  };

  // Handle switch changes for booking settings
  const handleBookingSwitchChange = (checked: boolean, id: string) => {
    const fieldName = id.replace('booking-', '');
    setBookingSettings(prev => ({
      ...prev,
      [fieldName]: checked
    }));
  };

  // Save booking settings
  const saveBookingChanges = () => {
    if (saveBookingSettings(bookingSettings)) {
      toast({
        title: "Success",
        description: "Booking settings saved successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save booking settings",
        variant: "destructive"
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking Settings</CardTitle>
        <CardDescription>
          Configure default booking options and policies.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="booking-checkInTime">Default Check-in Time</Label>
            <Input 
              id="booking-checkInTime" 
              value={bookingSettings.checkInTime} 
              onChange={handleBookingChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-checkOutTime">Default Check-out Time</Label>
            <Input 
              id="booking-checkOutTime" 
              value={bookingSettings.checkOutTime} 
              onChange={handleBookingChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-minStay">Minimum Stay (nights)</Label>
            <Input 
              id="booking-minStay" 
              type="number" 
              value={bookingSettings.minStay} 
              onChange={handleBookingChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-maxStay">Maximum Stay (nights)</Label>
            <Input 
              id="booking-maxStay" 
              type="number" 
              value={bookingSettings.maxStay} 
              onChange={handleBookingChange}
            />
          </div>
        </div>
        
        <Separator className="my-4" />
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="booking-autoConfirmation">Automatic Booking Confirmation</Label>
              <p className="text-sm text-muted-foreground">
                Automatically confirm bookings without manual approval
              </p>
            </div>
            <Switch 
              id="booking-autoConfirmation" 
              checked={bookingSettings.autoConfirmation}
              onCheckedChange={(checked) => handleBookingSwitchChange(checked, "booking-autoConfirmation")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="booking-requireAdvancePayment">Require Advance Payment</Label>
              <p className="text-sm text-muted-foreground">
                Require guests to make an advance payment to confirm booking
              </p>
            </div>
            <Switch 
              id="booking-requireAdvancePayment" 
              checked={bookingSettings.requireAdvancePayment}
              onCheckedChange={(checked) => handleBookingSwitchChange(checked, "booking-requireAdvancePayment")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="booking-sendEmailConfirmations">Send Email Confirmations</Label>
              <p className="text-sm text-muted-foreground">
                Automatically send email confirmations for new bookings
              </p>
            </div>
            <Switch 
              id="booking-sendEmailConfirmations" 
              checked={bookingSettings.sendEmailConfirmations}
              onCheckedChange={(checked) => handleBookingSwitchChange(checked, "booking-sendEmailConfirmations")}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={saveBookingChanges}>Save Changes</Button>
      </CardFooter>
    </Card>
  );
};
