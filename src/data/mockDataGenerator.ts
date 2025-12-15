
import { faker } from '@faker-js/faker';
import { User, Room, Booking, UserRole, FoodPreference, BookingStatus } from './types';

// Generate minimal admin user
export const generateUsers = (): User[] => {
  return [{
    id: faker.string.uuid(),
    name: 'Admin User',
    email: 'admin@thecorePench.com',
    role: 'admin' as UserRole,
    avatar: '',
    createdAt: new Date(),
  }];
};

// Generate mock rooms - 6 standard tents + 1 luxury suite + 1 dormitory
export const generateRooms = (): Room[] => {
  const standardTents = Array.from({ length: 6 }, (_, i) => ({
    id: `room-${101 + i}`,
    name: `Tent ${101 + i}`,
    type: 'double' as const,
    capacity: 2,
    basePrice: 3500,
    description: 'Comfortable tent with modern amenities and scenic views',
    amenities: [
      'AC',
      'Toiletries',
      'Hot Water',
      'Room Service'
    ],
    features: [
      'Queen Bed',
      'Twin Extra Beds',
      'Shower',
      'Attached Toilets'
    ],
    images: [`https://source.unsplash.com/random/800x600?tent=${i+1}`],
    status: 'available' as const,
    maxExtraBeds: 2
  }));

  const luxurySuite = {
    id: 'room-luxury-1',
    name: 'Royal Luxury Suite',
    type: 'luxury_suite' as const,
    capacity: 4,
    basePrice: 8500,
    description: 'Premium luxury suite with panoramic views, private deck, jacuzzi, and exclusive butler service. The ultimate glamping experience.',
    amenities: [
      'AC',
      'Premium Toiletries',
      'Hot Water',
      '24/7 Butler Service',
      'Mini Bar',
      'Private Jacuzzi',
      'Fireplace',
      'Smart TV',
      'Premium WiFi',
      'Coffee Machine'
    ],
    features: [
      'King Size Bed',
      'Living Area',
      'Private Deck',
      'Panoramic Windows',
      'Rain Shower',
      'Bathtub',
      'Walk-in Closet',
      'Premium Bedding'
    ],
    images: ['https://source.unsplash.com/random/800x600?luxury+tent'],
    status: 'available' as const,
    maxExtraBeds: 2
  };

  const dormitory = {
    id: 'room-dorm-1',
    name: 'Forest Dormitory',
    type: 'dormitory' as const,
    capacity: 10,
    basePrice: 1200,
    description: 'Spacious dormitory accommodation perfect for groups and backpackers. Shared facilities with individual lockers and common area.',
    amenities: [
      'Fan/AC',
      'Basic Toiletries',
      'Hot Water',
      'Locker Storage',
      'Common Area',
      'Shared Kitchen Access'
    ],
    features: [
      '10 Single Bunk Beds',
      'Shared Bathrooms',
      'Reading Lights',
      'Power Outlets',
      'Common Lounge'
    ],
    images: ['https://source.unsplash.com/random/800x600?dormitory'],
    status: 'available' as const,
    maxExtraBeds: 0
  };

  return [...standardTents, luxurySuite, dormitory];
};

// Generate empty bookings array for production
export const generateBookings = (): Booking[] => {
  return [];
};
