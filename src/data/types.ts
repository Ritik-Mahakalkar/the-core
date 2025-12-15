// Types for our application
export type UserRole = 'admin' | 'manager' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  mobile?: string;
  password?: string;
}

export type RoomType = 'double' | 'luxury_suite' | 'dormitory';
export type FoodPreference = 'veg' | 'non-veg' | 'jain';
export type BookingStatus = 
  | 'enquiry' 
  | 'confirmed_adv_paid' 
  | 'confirmed_adv_unpaid' 
  | 'checked_in' 
  | 'checked-out' 
  | 'cancelled' 
  | 'confirmed';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  basePrice: number;
  description: string;
  amenities: string[];
  features: string[];
  images: string[];
  status: 'available' | 'occupied' | 'maintenance';
  maxExtraBeds: number;
}

export interface Booking {
  id: string;
  roomId: string; // Primary room ID - kept for backward compatibility
  roomIds?: string[]; // Array of room IDs for multiple rooms booking
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestWhatsapp: string;
  checkIn: Date;
  checkOut: Date;
  totalAmount: number;
  advanceAmount: number;
  balanceAmount: number;
  status: BookingStatus;
  notes?: string;
  specialRequests?: string;
  createdAt: Date;
  paxCount: number;
  extraBeds: number;
  foodPreference: FoodPreference;
  createdBy?: string; // Added createdBy field to track who created the booking
}

export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  upcomingCheckIns: number;
  upcomingCheckOuts: number;
  totalRevenue: number;
  pendingPayments: number;
  pendingEnquiries?: number;
}

export interface PropertySettings {
  propertyName: string;
  propertyType: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
}

export interface BookingSettings {
  checkInTime: string;
  checkOutTime: string;
  minStay: number;
  maxStay: number;
  autoConfirmation: boolean;
  requireAdvancePayment: boolean;
  sendEmailConfirmations: boolean;
}

export interface NotificationSettings {
  newBookingNotifications: boolean;
  upcomingCheckInReminders: boolean;
  paymentNotifications: boolean;
  maintenanceAlerts: boolean;
  systemUpdates: boolean;
}

export interface Settings {
  property: PropertySettings;
  booking: BookingSettings;
  notification: NotificationSettings;
}
