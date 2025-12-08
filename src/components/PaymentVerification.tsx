import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { supabase } from '../lib/supabaseClient';

interface PaymentVerificationProps {
  transactionRef: string;
  buyerInfo: any;
  cartItems: any[];
  totalAmount: number;
  currency: string;
  shippingDetails: any;
  onSuccess: (orderId: string) => void;
  onFailure: () => void;
}

export function PaymentVerification({
  transactionRef,
  buyerInfo,
  cartItems,
  totalAmount,
  currency,
  shippingDetails,
  onSuccess,
  onFailure
}: PaymentVerificationProps) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [message, setMessage] = useState('Verifying your payment...');
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    verifyPaymentAndCreateOrder();
  }, []);

  const verifyPaymentAndCreateOrder = async () => {
    try {
      // Step 1: Verify payment with Flutterwave
      setMessage('Verifying payment with Flutterwave...');
      
      // In production, call your backend to verify with Flutterwave API
      // For now, we'll simulate verification
      const paymentVerified = await verifyFlutterwavePayment(transactionRef);
      
      if (!paymentVerified) {
        setStatus('failed');
        setMessage('Payment verification failed. Please contact support.');
        onFailure();
        return;
      }

      // Step 2: Create order in database
      setMessage('Creating your order...');
      const createdOrderId = await createOrder();
      
      if (!createdOrderId) {
        setStatus('failed');
        setMessage('Failed to create order. Please contact support.');
        onFailure();
        return;
      }

      // Step 3: Success!
      setOrderId(createdOrderId);
      setStatus('success');
      setMessage('Order created successfully!');
      
      // Wait a moment before redirecting
      setTimeout(() => {
        onSuccess(createdOrderId);
      }, 2000);
      
    } catch (error) {
      console.error('Payment verification error:', error);
      setStatus('failed');
      setMessage('An error occurred during verification.');
      onFailure();
    }
  };

  const verifyFlutterwavePayment = async (txRef: string): Promise<boolean> => {
    try {
      // TODO: Call your backend to verify with Flutterwave API
      // const response = await fetch('/api/verify-payment', {
      //   method: 'POST',
      //   body: JSON.stringify({ transaction_ref: txRef })
      // });
      // return response.ok;
      
      // For now, simulate verification (replace with real verification)
      await new Promise(resolve => setTimeout(resolve, 2000));
      return true; // Assume payment is verified
    } catch (error) {
      console.error('Payment verification error:', error);
      return false;
    }
  };

  const createOrder = async (): Promise<string | null> => {
    try {
      const generateOrderNumber = () => {
        const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `TP-${date}-${random}`;
      };

      // Create order record
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: buyerInfo.userId || null,
          buyer_name: buyerInfo.fullName,
          buyer_email: buyerInfo.email,
          order_number: generateOrderNumber(),
          status: 'confirmed', // Order is confirmed since payment is verified
          total_amount: shippingDetails.totalUSD,
          subtotal: shippingDetails.subtotalUSD,
          shipping_fee: shippingDetails.shippingFeeUSD,
          tax_amount: shippingDetails.taxUSD,
          currency: currency,
          payment_method: 'flutterwave',
          payment_status: 'paid', // Already paid and verified
          transaction_id: transactionRef,
          shipping_method: shippingDetails.shippingMethod,
          shipping_address: JSON.stringify(buyerInfo.address),
          notes: buyerInfo.notes || null
        })
        .select()
        .single();

      if (orderError) {
        console.error('Order creation error:', orderError);
        return null;
      }

      // Create order items
      const orderItems = cartItems.map(item => ({
        order_id: orderData.id,
        product_id: item.productId,
        seller_id: item.product?.seller_id || null,
        product_name: item.product?.name || 'Unknown Product',
        quantity: item.quantity,
        price: item.product?.price || 0,
        subtotal: (item.product?.price || 0) * item.quantity,
        image_url: item.product?.images?.[0] || null
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Order items creation error:', itemsError);
        // Try to delete the order if items creation failed
        await supabase.from('orders').delete().eq('id', orderData.id);
        return null;
      }

      return orderData.id;
    } catch (error) {
      console.error('Order creation error:', error);
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          {status === 'verifying' && (
            <>
              <Loader2 className="h-16 w-16 text-[#d4a574] animate-spin mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-[#2d5016] mb-2">
                Verifying Payment
              </h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">
                Please do not close this window...
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="bg-green-100 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-green-700 mb-2">
                Payment Verified!
              </h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-green-800">
                  Order #{orderId?.substring(0, 8).toUpperCase()}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Redirecting to order details...
                </p>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <XCircle className="h-12 w-12 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-red-700 mb-2">
                Payment Verification Failed
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm text-yellow-800 font-medium mb-1">
                      What happens next?
                    </p>
                    <p className="text-sm text-gray-600">
                      If you've been charged, our team will review your payment and create your order manually within 24 hours.
                    </p>
                  </div>
                </div>
              </div>
              <Button
                onClick={onFailure}
                className="bg-[#2d5016] hover:bg-[#1f3810] w-full"
              >
                Back to Checkout
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
