import React, { useState, useEffect } from 'react';
import { CheckCircle, Package, Truck, CreditCard, MessageSquare, Copy, ExternalLink, Calendar, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';

interface OrderConfirmationProps {
  onPageChange: (page: string) => void;
  orderId?: string;
}

export function OrderConfirmation({ onPageChange, orderId = 'TP-' + Date.now() }: OrderConfirmationProps) {
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [paymentVerifying, setPaymentVerifying] = useState(false);

  // Verify payment on component load (when returning from Flutterwave)
  useEffect(() => {
    const verifyPaymentStatus = async () => {
      // Check URL parameters for Flutterwave callback
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get('status');
      const txRef = urlParams.get('tx_ref');
      const transactionId = urlParams.get('transaction_id');

      if (status && transactionId) {
        setPaymentVerifying(true);
        console.log('🔍 Verifying payment:', { status, txRef, transactionId });

        try {
          const response = await fetch(`https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/verify/${transactionId}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('authToken') || 'mock-jwt-development-token'}`
            }
          });

          if (response.ok) {
            const verification = await response.json();
            console.log('✅ Payment verification result:', verification);
            
            if (verification.success && verification.status === 'successful') {
              setPaymentVerified(true);
              toast.success('Payment verified successfully!');
            } else {
              toast.warning('Payment verification pending. Please contact support if you have concerns.');
            }
          } else {
            console.error('Payment verification failed');
            toast.error('Could not verify payment status. Please contact support.');
          }
        } catch (error) {
          console.error('Payment verification error:', error);
          // Don't show error toast - order may still be valid
        } finally {
          setPaymentVerifying(false);
        }
      }
    };

    verifyPaymentStatus();
  }, []);

  // Fetch order data from backend
  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        console.log('📦 Fetching order data for ID:', orderId);
        const { supabase } = await import('../lib/supabaseClient');
        
        // Fetch order from Supabase
        const { data: orderData, error: orderError } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              id,
              product_id,
              product_name,
              quantity,
              price,
              subtotal,
              image_url
            )
          `)
          .eq('id', orderId)
          .single();

        if (orderError) {
          console.error('❌ Error fetching order:', orderError);
          setMockOrderData();
          return;
        }

        if (!orderData) {
          console.log('⚠️ Order not found, using mock data');
          setMockOrderData();
          return;
        }

        console.log('✅ Order data fetched:', orderData);
        
        // Parse shipping address if it's a JSON string
        let shippingAddress = orderData.shipping_address;
        if (typeof shippingAddress === 'string') {
          try {
            shippingAddress = JSON.parse(shippingAddress);
          } catch (e) {
            console.error('Failed to parse shipping address:', e);
            shippingAddress = {};
          }
        }
        
        // Format order data for display
        setOrderData({
          id: orderData.id,
          orderNumber: orderData.order_number,
          status: orderData.status || 'confirmed',
          paymentStatus: orderData.payment_status || 'completed',
          total: orderData.total_amount || 0,
          subtotal: orderData.subtotal || 0,
          shippingFee: orderData.shipping_fee || 0,
          tax: orderData.tax_amount || 0,
          currency: orderData.currency || 'USD',
          shippingCarrier: orderData.shipping_method || 'DHL Express',
          trackingNumber: orderData.tracking_number || 'Pending...',
          estimatedDelivery: orderData.estimated_delivery 
            ? new Date(orderData.estimated_delivery).toLocaleDateString() 
            : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          buyerNote: orderData.notes || '',
          items: (orderData.order_items || []).map((item: any) => ({
            id: item.id,
            name: item.product_name,
            price: item.price,
            quantity: item.quantity,
            image: item.image_url || 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400'
          })),
          shippingAddress: shippingAddress || {
            fullName: 'Customer',
            street: 'Not provided',
            city: 'Not provided',
            state: '',
            country: 'Not provided',
            postalCode: ''
          }
        });
      } catch (error) {
        console.error('❌ Exception fetching order:', error);
        setMockOrderData();
      } finally {
        setLoading(false);
      }
    };

    const setMockOrderData = () => {
      setOrderData({
        id: orderId,
        orderNumber: 'TP-NOTFOUND',
        status: 'confirmed',
        paymentStatus: 'completed',
        total: 0,
        shippingCarrier: 'DHL Express',
        trackingNumber: 'Pending...',
        estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        buyerNote: '',
        items: [],
        shippingAddress: {
          fullName: 'Customer',
          street: '123 Main Street',
          city: 'Lagos',
          state: 'Lagos State',
          country: 'Nigeria',
          postalCode: '100001'
        }
      });
    };

    fetchOrderData();
  }, [orderId]);

  if (loading || !orderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderData.id);
    toast.success('Order ID copied to clipboard');
  };

  const copyTrackingNumber = () => {
    navigator.clipboard.writeText(orderData.trackingNumber);
    toast.success('Tracking number copied to clipboard');
  };

  const openTrackingLink = () => {
    if (!orderData.trackingNumber || orderData.trackingNumber === 'Pending...') {
      toast.info('Tracking number will be available once your order ships');
      return;
    }
    
    // Determine carrier based on tracking number format or shipping carrier
    const trackingNumber = orderData.trackingNumber;
    const carrier = orderData.shippingCarrier?.toLowerCase() || '';
    
    let trackingUrl = '';
    
    if (carrier.includes('dhl') || trackingNumber.toUpperCase().startsWith('DHL')) {
      trackingUrl = `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`;
    } else if (carrier.includes('ups') || trackingNumber.toUpperCase().startsWith('UPS')) {
      trackingUrl = `https://www.ups.com/track?tracknum=${trackingNumber}`;
    } else if (carrier.includes('fedex')) {
      trackingUrl = `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`;
    } else if (carrier.includes('usps')) {
      trackingUrl = `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`;
    } else {
      // Default to DHL
      trackingUrl = `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`;
    }
    
    window.open(trackingUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 lg:py-8">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-[#2d5016] mb-2">Order Confirmed!</h1>
            <p className="text-gray-600 text-lg">Thank you for your purchase. Your order has been confirmed and will be shipped soon.</p>
            
            {/* Payment Verification Status */}
            {paymentVerifying && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg inline-block">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-blue-800">Verifying payment...</span>
                </div>
              </div>
            )}
            
            {!paymentVerifying && paymentVerified && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg inline-block">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-800">Payment verified by Flutterwave</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-[#2d5016]" />
                    <span>Order Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Order ID</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{orderData.id}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copyOrderId}
                          className="p-1 h-auto"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Order Status</Label>
                      <div className="mt-1">
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Confirmed
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Payment Status</Label>
                      <div className="mt-1">
                        <Badge className="bg-blue-100 text-blue-800">
                          <CreditCard className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Total Amount</Label>
                      <p className="text-lg font-bold text-[#2d5016] mt-1">${orderData.total.toFixed(2)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Truck className="h-5 w-5 text-[#2d5016]" />
                    <span>Shipping Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Shipping Carrier</Label>
                      <p className="font-medium mt-1">{orderData.shippingCarrier}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Estimated Delivery</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">{orderData.estimatedDelivery}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-500">Tracking Number</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{orderData.trackingNumber}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyTrackingNumber}
                        className="p-1 h-auto"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={openTrackingLink}
                    className="w-full md:w-auto bg-[#2d5016] hover:bg-[#1f3810] text-white"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Track Shipment
                  </Button>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-[#2d5016]" />
                    <span>Shipping Address</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm space-y-1">
                    <p className="font-medium">{orderData.shippingAddress.fullName}</p>
                    <p>{orderData.shippingAddress.street}</p>
                    <p>{orderData.shippingAddress.city}, {orderData.shippingAddress.state} {orderData.shippingAddress.postalCode}</p>
                    <p>{orderData.shippingAddress.country}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Buyer's Note */}
              {orderData.buyerNote && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MessageSquare className="h-5 w-5 text-[#2d5016]" />
                      <span>Your Note to Seller</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-blue-800 text-sm">{orderData.buyerNote}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Order Items Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Order Items</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Items List */}
                  <div className="space-y-3">
                    {orderData.items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-3 p-2 border border-gray-100 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-md object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                          <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Total */}
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total Paid</span>
                    <span className="text-[#2d5016]">${orderData.total.toFixed(2)}</span>
                  </div>

                  <Separator />

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button 
                      onClick={() => onPageChange('orders')}
                      className="w-full bg-[#2d5016] hover:bg-[#1f3810] text-white"
                    >
                      View All Orders
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={() => onPageChange('products')}
                      className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Continue Shopping
                    </Button>
                  </div>

                  {/* Support Info */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600 text-center">
                      Need help? Contact us at{' '}
                      <a href="mailto:support@tradepassport.com" className="text-[#2d5016] underline">
                        support@tradepassport.com
                      </a>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}