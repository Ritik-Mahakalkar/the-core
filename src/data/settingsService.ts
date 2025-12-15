
import { Settings, PropertySettings, BookingSettings, NotificationSettings } from './types';
import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';

// Default settings
const defaultSettings: Settings = {
  property: {
    propertyName: 'Seaside Resort',
    propertyType: 'Hotel',
    address: '123 Beach Road',
    city: 'Miami',
    state: 'Florida',
    zipCode: '33139',
    phone: '+1 (555) 123-4567',
    email: 'info@seasideresort.com'
  },
  booking: {
    checkInTime: '3:00 PM',
    checkOutTime: '11:00 AM',
    minStay: 1,
    maxStay: 30,
    autoConfirmation: false,
    requireAdvancePayment: true,
    sendEmailConfirmations: true
  },
  notification: {
    newBookingNotifications: true,
    upcomingCheckInReminders: true,
    paymentNotifications: true,
    maintenanceAlerts: false,
    systemUpdates: false
  }
};

export const getSettings = (): Settings => {
  const storedSettings = getFromLocalStorage('settings');
  if (storedSettings) {
    return storedSettings as Settings;
  }
  return defaultSettings;
};

export const saveSettings = (settings: Settings): boolean => {
  const ok = saveToLocalStorage('settings', settings);
  if (ok && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('settingsUpdated'));
  }
  return ok;
};

export const savePropertySettings = (propertySettings: PropertySettings): boolean => {
  const currentSettings = getSettings();
  const updatedSettings = {
    ...currentSettings,
    property: propertySettings
  };
  return saveSettings(updatedSettings);
};

export const saveBookingSettings = (bookingSettings: BookingSettings): boolean => {
  const currentSettings = getSettings();
  const updatedSettings = {
    ...currentSettings,
    booking: bookingSettings
  };
  return saveSettings(updatedSettings);
};

export const saveNotificationSettings = (notificationSettings: NotificationSettings): boolean => {
  const currentSettings = getSettings();
  const updatedSettings = {
    ...currentSettings,
    notification: notificationSettings
  };
  return saveSettings(updatedSettings);
};
