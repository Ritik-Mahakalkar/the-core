
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Receipt, Plus } from "lucide-react";
import { format } from "date-fns";
import { Payment, deletePayment } from '@/data';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface PaymentsListProps {
  payments: Payment[];
  onAddPayment: () => void;
  onRefresh: () => void;
  bookingId: string;
}

const PaymentsList = ({ payments, onAddPayment, onRefresh, bookingId }: PaymentsListProps) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const { toast } = useToast();
  
  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      await deletePayment(deleteId);
      toast({
        title: "Payment deleted",
        description: "The payment has been successfully deleted",
      });
      onRefresh();
    } catch (error) {
      console.error("Error deleting payment:", error);
      toast({
        title: "Error",
        description: "Failed to delete payment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setDeleteId(null);
    }
  };
  
  const getPaymentMethodLabel = (method: string) => {
    switch(method) {
      case 'cash': return 'Cash';
      case 'card': return 'Card';
      case 'upi': return 'UPI';
      case 'bank_transfer': return 'Bank Transfer';
      default: return method;
    }
  };
  
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Payment History</CardTitle>
          <Button onClick={onAddPayment} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Add Payment
          </Button>
        </CardHeader>
        <CardContent>
          {payments.length > 0 ? (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between border-b pb-3 last:border-b-0">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">₹{payment.amount}</p>
                        <Badge variant="outline">{getPaymentMethodLabel(payment.paymentMethod)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(payment.paymentDate), "PP")}
                        {payment.transactionId && ` • ID: ${payment.transactionId}`}
                      </p>
                    </div>
                  </div>
                  
                  {isAdmin && (
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-destructive" 
                      onClick={() => setDeleteId(payment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No payments recorded for this booking
            </div>
          )}
        </CardContent>
      </Card>
      
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this payment?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the payment record
              and remove the data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PaymentsList;
