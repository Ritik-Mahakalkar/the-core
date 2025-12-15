
import { supabase } from '@/integrations/supabase/client';
import { Booking } from '../types';

// Helper function to convert booking to Supabase format
export const convertToSupabaseBooking = (booking: Booking) => {
  return {
    id: booking.id,
    room_id: booking.roomId,
    room_ids: booking.roomIds || null, // Add room_ids support
    guest_name: booking.guestName,
    guest_email: booking.guestEmail || '',
    guest_phone: booking.guestPhone,
    guest_whatsapp: booking.guestWhatsapp,
    check_in: booking.checkIn.toISOString(),
    check_out: booking.checkOut.toISOString(),
    total_amount: booking.totalAmount,
    advance_amount: booking.advanceAmount,
    balance_amount: booking.balanceAmount,
    status: booking.status,
    notes: booking.notes || null,
    special_requests: booking.specialRequests || null,
    created_at: booking.createdAt.toISOString(),
    pax_count: booking.paxCount,
    extra_beds: booking.extraBeds,
    food_preference: booking.foodPreference,
    created_by: booking.createdBy || null
  };
};

// Helper function to convert from Supabase format to app format
export const convertFromSupabaseBooking = (booking: any): Booking => {
  return {
    id: booking.id,
    roomId: booking.room_id,
    roomIds: booking.room_ids || undefined, // Add room_ids support
    guestName: booking.guest_name,
    guestEmail: booking.guest_email || '',
    guestPhone: booking.guest_phone,
    guestWhatsapp: booking.guest_whatsapp,
    checkIn: new Date(booking.check_in),
    checkOut: new Date(booking.check_out),
    totalAmount: booking.total_amount,
    advanceAmount: booking.advance_amount,
    balanceAmount: booking.balance_amount,
    status: booking.status as any,
    notes: booking.notes || undefined,
    specialRequests: booking.special_requests || undefined,
    createdAt: new Date(booking.created_at),
    paxCount: booking.pax_count,
    extraBeds: booking.extra_beds,
    foodPreference: booking.food_preference as any,
    createdBy: booking.created_by || undefined,
  };
};

// Fetch bookings from Supabase
export const fetchBookingsFromSupabase = async (): Promise<Booking[] | null> => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false }); // Sort latest to oldest
    
    if (error) {
      console.error('Error fetching bookings from Supabase:', error);
      return null;
    }
    
    if (data && data.length > 0) {
      return data.map(convertFromSupabaseBooking);
    }
    
    return [];
  } catch (error) {
    console.error('Error in fetchBookingsFromSupabase:', error);
    return null;
  }
};

// Add booking to Supabase
export const addBookingToSupabase = async (booking: Booking): Promise<boolean> => {
  try {
    console.log('🔄 Converting booking for Supabase:', booking);
    const supabaseBooking = convertToSupabaseBooking(booking);
    console.log('🔄 Converted booking:', supabaseBooking);
    
    const { data, error } = await supabase
      .from('bookings')
      .insert(supabaseBooking)
      .select()
      .single();
    
    if (error) {
      console.error('❌ Error adding booking to Supabase:', error);
      console.error('❌ Error details:', error.message, error.code, error.details);
      return false;
    }
    
    console.log('✅ Successfully added booking to Supabase:', data);
    return true;
  } catch (error) {
    console.error('❌ Error in addBookingToSupabase:', error);
    return false;
  }
};

// Update booking in Supabase
export const updateBookingInSupabase = async (booking: Booking): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('bookings')
      .update({
        room_id: booking.roomId,
        room_ids: booking.roomIds || null, // Add room_ids support
        guest_name: booking.guestName,
        guest_email: booking.guestEmail,
        guest_phone: booking.guestPhone,
        guest_whatsapp: booking.guestWhatsapp,
        check_in: booking.checkIn.toISOString(),
        check_out: booking.checkOut.toISOString(),
        total_amount: booking.totalAmount,
        advance_amount: booking.advanceAmount,
        balance_amount: booking.balanceAmount,
        status: booking.status,
        notes: booking.notes || null,
        special_requests: booking.specialRequests || null,
        pax_count: booking.paxCount,
        extra_beds: booking.extraBeds,
        food_preference: booking.foodPreference,
        created_by: booking.createdBy || null
      })
      .eq('id', booking.id);
    
    if (error) {
      console.error('Error updating booking in Supabase:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in updateBookingInSupabase:', error);
    return false;
  }
};

// Delete booking from Supabase
export const deleteBookingFromSupabase = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting booking from Supabase:', error);
      return false;
    }
    
    // Delete related payments
    const { error: paymentError } = await supabase
      .from('payments')
      .delete()
      .eq('booking_id', id);
    
    if (paymentError) {
      console.error('Error deleting related payments from Supabase:', paymentError);
    }
    
    return true;
  } catch (error) {
    console.error('Error in deleteBookingFromSupabase:', error);
    return false;
  }
};
