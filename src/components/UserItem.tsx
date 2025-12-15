
import { useState } from 'react';
import { User, UserRole } from '@/data/types';
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2, Shield, Phone, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserItemProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onChangeRole: (user: User) => void;
  onChangePassword: (user: User) => void;
  bookingCount?: number;
  isAdmin?: boolean;
}

const UserItem = ({ user, onEdit, onDelete, onChangeRole, onChangePassword, bookingCount = 0, isAdmin = false }: UserItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'manager':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'staff':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <div className="flex items-center justify-between p-4 border-b last:border-0">
      <div className="flex items-center gap-4">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            <span className="font-medium text-lg">
              {user.name.charAt(0)}
            </span>
          )}
        </div>
        <div className="space-y-1">
          <h3 className="font-medium">{user.name}</h3>
          <div className="flex flex-col text-sm text-muted-foreground">
            <span>{user.email}</span>
            {user.mobile && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" /> {user.mobile}
              </span>
            )}
            <span className="text-xs">Bookings: {bookingCount}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Badge className={getRoleBadgeStyle(user.role)} variant="outline">
          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </Badge>
        <span className="text-sm text-muted-foreground hidden md:inline">
          Added on {format(new Date(user.createdAt), "MMM d, yyyy")}
        </span>
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => {
              setIsOpen(false);
              setTimeout(() => onEdit(user), 100);
            }}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit User
            </DropdownMenuItem>
            {isAdmin && (
              <DropdownMenuItem onClick={() => {
                setIsOpen(false);
                setTimeout(() => onChangeRole(user), 100);
              }}>
                <Shield className="mr-2 h-4 w-4" />
                Change Role
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => {
              setIsOpen(false);
              setTimeout(() => onChangePassword(user), 100);
            }}>
              <Lock className="mr-2 h-4 w-4" />
              Set Password
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-red-600"
              onClick={() => {
                setIsOpen(false);
                setTimeout(() => onDelete(user), 100);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default UserItem;
