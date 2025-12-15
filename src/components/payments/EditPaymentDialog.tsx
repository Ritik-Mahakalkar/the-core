
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Booking, Payment, getPaymentsForBooking, addPayment, getRoomById } from '@/data';
import { updateBooking } from '@/data/bookingService';
import { useToast } from "@/hooks/use-toast";
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

interface EditPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  onRefresh: () => void;
}

const EditPaymentDialog = ({ open, onOpenChange, booking, onRefresh }: EditPaymentDialogProps) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [newAmount, setNewAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'bank_transfer'>('cash');
  const [transactionId, setTransactionId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    if (booking && open) {
      fetchPayments();
      // Set default new payment amount to balance
      setNewAmount(booking.balanceAmount);
    }
  }, [booking, open]);
  
  const fetchPayments = async () => {
    if (!booking) return;
    
    try {
      const bookingPayments = await getPaymentsForBooking(booking.id);
      setPayments(bookingPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast({
        title: "Error",
        description: "Failed to load payment history",
        variant: "destructive"
      });
    }
  };
  
  const handleSubmit = async () => {
    if (!booking) return;
    
    // Validate amount
    if (newAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive"
      });
      return;
    }
    
    // Don't allow payment greater than balance
    if (newAmount > booking.balanceAmount) {
      toast({
        title: "Amount Exceeds Balance",
        description: `Maximum amount to collect is ₹${booking.balanceAmount}`,
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Add a new payment
      await addPayment({
        bookingId: booking.id,
        amount: newAmount,
        paymentDate: new Date(),
        paymentMethod,
        transactionId: transactionId || undefined,
        notes: notes || undefined
      });
      
      // Update booking with new balance
      const newAdvanceAmount = booking.advanceAmount + newAmount;
      const newBalanceAmount = booking.balanceAmount - newAmount;
      
      // Check if fully paid and update status if guest is checking out
      let newStatus = booking.status;
      if (newBalanceAmount === 0 && booking.status === 'checked_in') {
        // Only update status if it's checking out time
        const today = new Date();
        const checkoutDate = new Date(booking.checkOut);
        const isSameDay = formatInTimeZone(today, 'Asia/Kolkata', 'yyyy-MM-dd') === 
                          formatInTimeZone(checkoutDate, 'Asia/Kolkata', 'yyyy-MM-dd');
        
        if (isSameDay) {
          newStatus = 'checked-out';
        }
      }
      
      await updateBooking({
        ...booking,
        advanceAmount: newAdvanceAmount,
        balanceAmount: newBalanceAmount,
        status: newStatus
      });
      
      toast({
        title: "Payment Added",
        description: `Payment of ₹${newAmount} recorded successfully.`,
      });
      
      // Reset form
      setNewAmount(0);
      setPaymentMethod('cash');
      setTransactionId('');
      setNotes('');
      
      // Refresh data
      onRefresh();
      onOpenChange(false);
    } catch (error) {
      console.error("Error adding payment:", error);
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  const room = booking ? getRoomById(booking.roomId) : null;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Payment</DialogTitle>
        </DialogHeader>
        
        {booking && (
          <div className="space-y-4">
            <div className="border rounded-md p-3 bg-muted/30">
              <div className="flex justify-between mb-2">
                <span className="font-medium">{booking.guestName}</span>
                <span>{room?.name}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <div className="text-muted-foreground">Total</div>
                  <div className="font-medium">₹{booking.totalAmount}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Paid</div>
                  <div className="font-medium">₹{booking.advanceAmount}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Balance</div>
                  <div className="font-medium text-red-500">₹{booking.balanceAmount}</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Payment Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                    placeholder="Enter amount"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="method">Payment Method</Label>
                  <Select 
                    value={paymentMethod} 
                    onValueChange={(value) => setPaymentMethod(value as any)}
                  >
                    <SelectTrigger id="method">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="transactionId">Transaction ID (optional)</Label>
                <Input
                  id="transactionId"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction ID"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this payment"
                />
              </div>
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading || !booking || newAmount <= 0}>
            {loading ? "Processing..." : "Add Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditPaymentDialog;
