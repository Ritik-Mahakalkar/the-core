
import { faker } from '@faker-js/faker';
import { supabase } from '@/integrations/supabase/client';
import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  paymentDate: Date;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer';
  transactionId?: string;
  notes?: string;
  createdAt: Date;
}

// Helper function to get all payments
export const getAllPayments = async (): Promise<Payment[]> => {
  try {
    // Try to fetch from Supabase
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('payment_date', { ascending: false }); // Sort latest to oldest
    
    if (error) {
      console.error('Error fetching payments from Supabase:', error);
      // Fall back to local storage
      return getPaymentsFromLocalStorage();
    }
    
    if (data && data.length > 0) {
      // Convert from Supabase format to our app format
      return data.map(payment => ({
        id: payment.id,
        bookingId: payment.booking_id,
        amount: payment.amount,
        paymentDate: new Date(payment.payment_date),
        paymentMethod: payment.payment_method as 'cash' | 'card' | 'upi' | 'bank_transfer',
        transactionId: payment.transaction_id || undefined,
        notes: payment.notes || undefined,
        createdAt: new Date(payment.created_at)
      }));
    }
    
    // If Supabase has no data, fall back to local storage
    return getPaymentsFromLocalStorage();
  } catch (error) {
    console.error('Error in getAllPayments:', error);
    // Fall back to local storage in case of any error
    return getPaymentsFromLocalStorage();
  }
};

// Helper function to get payments from local storage
const getPaymentsFromLocalStorage = (): Payment[] => {
  const storedPayments = getFromLocalStorage('payments');
  if (storedPayments && storedPayments.length > 0) {
    // Convert string dates back to Date objects
    return storedPayments.map((payment: any) => ({
      ...payment,
      paymentDate: new Date(payment.paymentDate),
      createdAt: new Date(payment.createdAt)
    }));
  }
  return [];
};

// Helper function to get payments for a specific booking
export const getPaymentsForBooking = async (bookingId: string): Promise<Payment[]> => {
  const allPayments = await getAllPayments();
  return allPayments.filter(payment => payment.bookingId === bookingId);
};

// Add a payment
export const addPayment = async (payment: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> => {
  const newPayment = {
    ...payment,
    id: faker.string.uuid(),
    createdAt: new Date(),
  };
  
  try {
    // First, try to add to Supabase
    const { data, error } = await supabase
      .from('payments')
      .insert({
        id: newPayment.id,
        booking_id: newPayment.bookingId,
        amount: newPayment.amount,
        payment_date: newPayment.paymentDate.toISOString(),
        payment_method: newPayment.paymentMethod,
        transaction_id: newPayment.transactionId || null,
        notes: newPayment.notes || null,
        created_at: newPayment.createdAt.toISOString()
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error adding payment to Supabase:', error);
      // Fall back to local storage
    } else {
      console.log('Payment added to Supabase successfully');
    }
  } catch (error) {
    console.error('Error in addPayment Supabase operation:', error);
    // Fall back to local storage
  }
  
  // Always update local storage as fallback
  const currentPayments = await getAllPayments();
  const updatedPayments = [...currentPayments, newPayment];
  saveToLocalStorage('payments', updatedPayments);
  
  return newPayment;
};

// Update a payment
export const updatePayment = async (updatedPayment: Payment): Promise<boolean> => {
  try {
    // First, try to update in Supabase
    const { error } = await supabase
      .from('payments')
      .update({
        booking_id: updatedPayment.bookingId,
        amount: updatedPayment.amount,
        payment_date: updatedPayment.paymentDate.toISOString(),
        payment_method: updatedPayment.paymentMethod,
        transaction_id: updatedPayment.transactionId || null,
        notes: updatedPayment.notes || null
      })
      .eq('id', updatedPayment.id);
    
    if (error) {
      console.error('Error updating payment in Supabase:', error);
      // Fall back to local storage
    } else {
      console.log('Payment updated in Supabase successfully');
    }
  } catch (error) {
    console.error('Error in updatePayment Supabase operation:', error);
    // Fall back to local storage
  }
  
  // Always update local storage as fallback
  const currentPayments = await getAllPayments();
  const updatedPayments = currentPayments.map(payment => 
    payment.id === updatedPayment.id ? updatedPayment : payment
  );
  
  return saveToLocalStorage('payments', updatedPayments);
};

// Delete a payment
export const deletePayment = async (id: string): Promise<boolean> => {
  try {
    // First, try to delete from Supabase
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting payment from Supabase:', error);
      // Fall back to local storage
    } else {
      console.log('Payment deleted from Supabase successfully');
    }
  } catch (error) {
    console.error('Error in deletePayment Supabase operation:', error);
    // Fall back to local storage
  }
  
  // Always update local storage as fallback
  const currentPayments = await getAllPayments();
  const updatedPayments = currentPayments.filter(payment => payment.id !== id);
  
  return saveToLocalStorage('payments', updatedPayments);
};

// Delete all payments for a booking
export const deletePaymentsForBooking = async (bookingId: string): Promise<boolean> => {
  try {
    // First, try to delete from Supabase
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('booking_id', bookingId);
    
    if (error) {
      console.error('Error deleting payments for booking from Supabase:', error);
      // Fall back to local storage
    } else {
      console.log('All payments for booking deleted from Supabase successfully');
    }
  } catch (error) {
    console.error('Error in deletePaymentsForBooking Supabase operation:', error);
    // Fall back to local storage
  }
  
  // Always update local storage as fallback
  const currentPayments = await getAllPayments();
  const updatedPayments = currentPayments.filter(payment => payment.bookingId !== bookingId);
  
  return saveToLocalStorage('payments', updatedPayments);
};
