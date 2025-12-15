
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PropertySettings, savePropertySettings } from "@/data";
import { useToast } from "@/hooks/use-toast";

interface PropertySettingsProps {
  initialSettings: PropertySettings;
}

export const PropertySettingsForm = ({ initialSettings }: PropertySettingsProps) => {
  const { toast } = useToast();
  const [propertySettings, setPropertySettings] = useState(initialSettings);

  // Handle property settings change
  const handlePropertyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const fieldName = id.replace('property-', '');
    setPropertySettings(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  // Save property settings
  const savePropertyChanges = () => {
    if (savePropertySettings(propertySettings)) {
      toast({
        title: "Success",
        description: "Property settings saved successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save property settings",
        variant: "destructive"
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Property Information</CardTitle>
        <CardDescription>
          Update your property details and contact information.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="property-propertyName">Property Name</Label>
            <Input 
              id="property-propertyName" 
              value={propertySettings.propertyName} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-propertyType">Property Type</Label>
            <Input 
              id="property-propertyType" 
              value={propertySettings.propertyType} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-address">Address</Label>
            <Input 
              id="property-address" 
              value={propertySettings.address} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-city">City</Label>
            <Input 
              id="property-city" 
              value={propertySettings.city} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-state">State</Label>
            <Input 
              id="property-state" 
              value={propertySettings.state} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-zipCode">Zip Code</Label>
            <Input 
              id="property-zipCode" 
              value={propertySettings.zipCode} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-phone">Phone Number</Label>
            <Input 
              id="property-phone" 
              value={propertySettings.phone} 
              onChange={handlePropertyChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property-email">Email</Label>
            <Input 
              id="property-email" 
              value={propertySettings.email} 
              onChange={handlePropertyChange}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={savePropertyChanges}>Save Changes</Button>
      </CardFooter>
    </Card>
  );
};
