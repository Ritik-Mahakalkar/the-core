
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { getAllBookings } from '@/data';
import { User, UserRole } from '@/data/types';
import UserItem from '@/components/UserItem';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from '@/contexts/AuthContext';
import { getAllUsersFromSupabase, createUserInSupabase, updateUserRoleInSupabase, deleteUserFromSupabase, CreateUserData } from '@/data/supabaseUserService';

const UsersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [bookingCounts, setBookingCounts] = useState<Record<string, number>>({});
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] = useState(false);
  const [isChangeRoleDialogOpen, setIsChangeRoleDialogOpen] = useState(false);
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'staff' as UserRole,
    mobile: '',
    password: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const { toast } = useToast();
  const { currentUser } = useAuth();
  
  const loadUsers = useCallback(async () => {
    const allUsers = await getAllUsersFromSupabase();
    setUsers(allUsers);
    
    // Calculate booking counts for each user
    try {
      const allBookings = await getAllBookings();
      const counts: Record<string, number> = {};
      
      allUsers.forEach(user => {
        counts[user.id] = allBookings.filter(booking => booking.createdBy === user.name).length;
      });
      
      setBookingCounts(counts);
    } catch (error) {
      console.error('Error loading booking counts:', error);
    }
  }, []);
  
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);
  
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.mobile && user.mobile.includes(searchTerm))
  );

  const adminCount = users.filter(user => user.role === 'admin').length;
  const managerCount = users.filter(user => user.role === 'manager').length;
  const staffCount = users.filter(user => user.role === 'staff').length;
  
  const validatePassword = (password: string, confirmation: string) => {
    if (password !== confirmation) {
      toast({
        title: "Password Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return false;
    }
    
    if (password && password.length < 6) {
      toast({
        title: "Password Error",
        description: "Password must be at least 6 characters long",
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };
  
  const resetDialogStates = () => {
    setNewUser({
      name: '',
      email: '',
      role: 'staff',
      mobile: '',
      password: '',
    });
    setConfirmPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setSelectedUser(null);
  };
  
  const closeAllDialogs = () => {
    setIsAddUserDialogOpen(false);
    setIsEditUserDialogOpen(false);
    setIsChangeRoleDialogOpen(false);
    setIsChangePasswordDialogOpen(false);
    setIsDeleteDialogOpen(false);
  };
  
  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }
    
    if (newUser.password && !validatePassword(newUser.password, confirmPassword)) {
      return;
    }
    
    // First close dialogs to prevent UI freeze
    closeAllDialogs();
    
    // Then perform the operation after a small delay
    setTimeout(async () => {
      try {
        const { user: addedUser, error } = await createUserInSupabase(newUser as CreateUserData);
        
        if (error) {
          toast({
            title: "Error",
            description: error,
            variant: "destructive",
          });
          return;
        }
        
        // Reset form state
        resetDialogStates();
        
        // Reload users
        await loadUsers();
        
        toast({
          title: "User added",
          description: "The user has been added successfully",
        });
      } catch (error) {
        console.error("Error adding user:", error);
        toast({
          title: "Error",
          description: "Failed to add user",
          variant: "destructive",
        });
      }
    }, 300);
  };
  
  const handleEditUser = async () => {
    if (!selectedUser || !selectedUser.name || !selectedUser.email) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }
    
    // First close dialogs to prevent UI freeze
    closeAllDialogs();
    
    // Then perform the operation after a small delay
    setTimeout(async () => {
      try {
        // For now, we'll just show a message that editing is not fully implemented
        toast({
          title: "Feature Limited",
          description: "User editing will be implemented with full Supabase integration",
          variant: "destructive",
        });
        
        // Reset form state
        resetDialogStates();
      } catch (error) {
        console.error("Error updating user:", error);
        toast({
          title: "Error",
          description: "Failed to update user",
          variant: "destructive",
        });
      }
    }, 300);
  };
  
  const handleChangeRole = async () => {
    if (!selectedUser) return;
    
    // First close dialogs to prevent UI freeze
    closeAllDialogs();
    
    // Then perform the operation after a small delay
    setTimeout(async () => {
      try {
        const wasSuccessful = await updateUserRoleInSupabase(selectedUser.id, selectedUser.role);
        
        // Reset form state
        resetDialogStates();
        
        if (wasSuccessful) {
          // Reload users
          await loadUsers();
          
          toast({
            title: "Role updated",
            description: `The user's role has been updated successfully`,
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to update role",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error updating role:", error);
        toast({
          title: "Error",
          description: "Failed to update role",
          variant: "destructive",
        });
      }
    }, 300);
  };
  
  const handleChangePassword = async () => {
    if (!selectedUser) return;
    
    if (!validatePassword(newPassword, confirmNewPassword)) {
      return;
    }
    
    // First close dialogs to prevent UI freeze
    closeAllDialogs();
    
    // Then perform the operation after a small delay
    setTimeout(async () => {
      try {
        // Password change requires admin privileges in Supabase
        toast({
          title: "Feature Limited",
          description: "Password changes require admin access and are not yet implemented",
          variant: "destructive",
        });
        
        // Reset form state
        resetDialogStates();
      } catch (error) {
        console.error("Error updating password:", error);
        toast({
          title: "Error",
          description: "Failed to update password",
          variant: "destructive",
        });
      }
    }, 300);
  };
  
  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    
    // First close dialogs to prevent UI freeze
    closeAllDialogs();
    
    // Then perform the operation after a small delay
    setTimeout(async () => {
      try {
        const wasSuccessful = await deleteUserFromSupabase(selectedUser.id);
        
        // Reset form state
        resetDialogStates();
        
        if (wasSuccessful) {
          // Reload users
          await loadUsers();
          
          toast({
            title: "User deleted",
            description: "The user has been deleted successfully",
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to delete user",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error deleting user:", error);
        toast({
          title: "Error",
          description: "Failed to delete user",
          variant: "destructive",
        });
      }
    }, 300);
  };
  
  const openEditDialog = (user: User) => {
    setSelectedUser({...user});
    setIsEditUserDialogOpen(true);
  };
  
  const openChangeRoleDialog = (user: User) => {
    setSelectedUser({...user});
    setIsChangeRoleDialogOpen(true);
  };
  
  const openChangePasswordDialog = (user: User) => {
    setSelectedUser({...user});
    setNewPassword('');
    setConfirmNewPassword('');
    setIsChangePasswordDialogOpen(true);
  };
  
  const openDeleteDialog = (user: User) => {
    setSelectedUser({...user});
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage user accounts and access permissions.</p>
        </div>
        {currentUser?.role === 'admin' && (
          <Button className="flex items-center gap-2" onClick={() => setIsAddUserDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">Administrators</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{adminCount}</div>
            <p className="text-sm text-muted-foreground">Full access users</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">Managers</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{managerCount}</div>
            <p className="text-sm text-muted-foreground">Property managers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">Staff</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{staffCount}</div>
            <p className="text-sm text-muted-foreground">Limited access users</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg">All Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredUsers.length > 0 ? (
            <div>
              {filteredUsers.map((user) => (
                <UserItem 
                  key={user.id} 
                  user={user} 
                  onEdit={openEditDialog}
                  onDelete={openDeleteDialog}
                  onChangeRole={openChangeRoleDialog}
                  onChangePassword={openChangePasswordDialog}
                  bookingCount={bookingCounts[user.id] || 0}
                  isAdmin={currentUser?.role === 'admin'}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              No users matching your search criteria were found.
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isAddUserDialogOpen} onOpenChange={(open) => {
        setIsAddUserDialogOpen(open);
        if (!open) resetDialogStates();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account with specific permissions.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                placeholder="Enter user's full name" 
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="Enter user's email" 
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile Number</Label>
              <Input 
                id="mobile" 
                type="tel"
                placeholder="Enter user's mobile number" 
                value={newUser.mobile || ''}
                onChange={(e) => setNewUser({...newUser, mobile: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                placeholder="Enter password" 
                value={newUser.password || ''}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input 
                id="confirmPassword" 
                type="password"
                placeholder="Confirm password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select 
                defaultValue={newUser.role}
                onValueChange={(value) => setNewUser({...newUser, role: value as UserRole})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-1">
                {newUser.role === 'admin' && "Full access to all systems and settings."}
                {newUser.role === 'manager' && "Can manage bookings, rooms, and staff users."}
                {newUser.role === 'staff' && "Limited access to manage bookings only."}
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => closeAllDialogs()}>
              Cancel
            </Button>
            <Button onClick={handleAddUser}>
              Add User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditUserDialogOpen} onOpenChange={(open) => {
        setIsEditUserDialogOpen(open);
        if (!open) resetDialogStates();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user details and information.
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editName">Full Name</Label>
                <Input 
                  id="editName" 
                  value={selectedUser.name}
                  onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="editEmail">Email Address</Label>
                <Input 
                  id="editEmail" 
                  type="email"
                  value={selectedUser.email}
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="editMobile">Mobile Number</Label>
                <Input 
                  id="editMobile" 
                  type="tel"
                  value={selectedUser.mobile || ''}
                  onChange={(e) => setSelectedUser({...selectedUser, mobile: e.target.value})}
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => closeAllDialogs()}>
              Cancel
            </Button>
            <Button onClick={handleEditUser}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isChangeRoleDialogOpen} onOpenChange={(open) => {
        setIsChangeRoleDialogOpen(open);
        if (!open) resetDialogStates();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the permissions level for this user.
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="mb-4">
                <p className="font-medium">{selectedUser.name}</p>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select 
                  defaultValue={selectedUser.role}
                  onValueChange={(value) => setSelectedUser({...selectedUser, role: value as UserRole})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedUser.role === 'admin' && "Full access to all systems and settings."}
                  {selectedUser.role === 'manager' && "Can manage bookings, rooms, and staff users."}
                  {selectedUser.role === 'staff' && "Limited access to manage bookings only."}
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => closeAllDialogs()}>
              Cancel
            </Button>
            <Button onClick={handleChangeRole}>
              Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isChangePasswordDialogOpen} onOpenChange={(open) => {
        setIsChangePasswordDialogOpen(open);
        if (!open) resetDialogStates();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Password</DialogTitle>
            <DialogDescription>
              Update the password for this user.
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="mb-4">
                <p className="font-medium">{selectedUser.name}</p>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input 
                  id="newPassword" 
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                <Input 
                  id="confirmNewPassword" 
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => closeAllDialogs()}>
              Cancel
            </Button>
            <Button onClick={handleChangePassword}>
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        setIsDeleteDialogOpen(open);
        if (!open) resetDialogStates();
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user
              {selectedUser && ` ${selectedUser.name}`} and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => closeAllDialogs()}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteUser}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UsersPage;
