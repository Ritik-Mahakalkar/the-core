
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { getFromLocalStorage, saveToLocalStorage } from "@/data/storageUtils";
import { supabase } from "@/integrations/supabase/client";

interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeoutEnabled: boolean;
}

export const SecuritySettingsForm = () => {
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Get security settings from localStorage or use defaults
  const defaultSettings = { twoFactorEnabled: false, sessionTimeoutEnabled: true };
  const storedSettings = getFromLocalStorage("securitySettings") || defaultSettings;
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(storedSettings);

  const handleSwitchChange = (checked: boolean, setting: keyof SecuritySettings) => {
    setSecuritySettings(prev => ({
      ...prev,
      [setting]: checked
    }));
  };

  const handleSaveChanges = async () => {
    // Validate password fields if they're filled in
    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        toast({
          title: "Validation Error",
          description: "Current password is required to update password",
          variant: "destructive"
        });
        return;
      }
      
      if (newPassword !== confirmPassword) {
        toast({
          title: "Validation Error",
          description: "New password and confirmation do not match",
          variant: "destructive"
        });
        return;
      }

      if (newPassword.length < 6) {
        toast({
          title: "Validation Error",
          description: "New password must be at least 6 characters",
          variant: "destructive"
        });
        return;
      }

      setIsUpdating(true);
      
      try {
        // Update password via Supabase Auth
        const { error } = await supabase.auth.updateUser({ 
          password: newPassword 
        });
        
        if (error) {
          toast({
            title: "Password Update Failed",
            description: error.message,
            variant: "destructive"
          });
          setIsUpdating(false);
          return;
        }
        
        toast({
          title: "Password Updated",
          description: "Your password has been successfully updated",
        });
        
        // Clear password fields
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (err) {
        toast({
          title: "Error",
          description: "An unexpected error occurred while updating password",
          variant: "destructive"
        });
      } finally {
        setIsUpdating(false);
      }
    }
    
    // Save security settings
    if (saveToLocalStorage("securitySettings", securitySettings)) {
      toast({
        title: "Success",
        description: "Security settings saved successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save security settings",
        variant: "destructive"
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Security</CardTitle>
        <CardDescription>
          Manage your account security settings and passwords.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <Input 
              id="current-password" 
              type="password" 
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input 
              id="new-password" 
              type="password" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input 
              id="confirm-password" 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>
        
        <Separator className="my-4" />
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Switch 
              checked={securitySettings.twoFactorEnabled}
              onCheckedChange={(checked) => handleSwitchChange(checked, "twoFactorEnabled")}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Session Timeout</Label>
              <p className="text-sm text-muted-foreground">
                Automatically log out after period of inactivity
              </p>
            </div>
            <Switch 
              checked={securitySettings.sessionTimeoutEnabled}
              onCheckedChange={(checked) => handleSwitchChange(checked, "sessionTimeoutEnabled")}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSaveChanges} disabled={isUpdating}>
          {isUpdating ? "Updating..." : "Update Security Settings"}
        </Button>
      </CardFooter>
    </Card>
  );
};
