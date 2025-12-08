import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, CreditCard, Truck, MessageSquare, Check, Calendar, Package } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/CartContext';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';

// Declare Flutterwave types for window object
declare global {
  interface Window {
    FlutterwaveCheckout: (config: any) => void;
  }
}

interface CheckoutProps {
  onPageChange: (page: string, orderId?: string) => void;
}

export function Checkout({ onPageChange }: CheckoutProps) {
  const { items, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingRates, setLoadingRates] = useState(false);
  const [shippingRates, setShippingRates] = useState<any[]>([]);
  const [buyerInfo, setBuyerInfo] = useState({
    fullName: user?.firstName + ' ' + user?.lastName || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    country: '',
    postalCode: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('flutterwave');
  const [currency, setCurrency] = useState('USD'); // Default currency
  const [shippingMethod, setShippingMethod] = useState('');
  const [buyerNote, setBuyerNote] = useState('');

  const currencies = [
    { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rate: 1550 }, // 1 USD = 1550 NGN
    { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 }, // Base currency
    { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', rate: 15.5 }, // 1 USD = 15.5 GHS
    { code: 'ZAR', symbol: 'R', name: 'South African Rand', rate: 18.5 }, // 1 USD = 18.5 ZAR
    { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79 }, // 1 USD = 0.79 GBP
    { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92 }, // 1 USD = 0.92 EUR
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', rate: 1.36 } // 1 USD = 1.36 CAD
  ];

  const selectedCurrency = currencies.find(c => c.code === currency) || currencies[0];

  // Currency conversion function
  const convertPrice = (usdPrice: number): number => {
    return usdPrice * selectedCurrency.rate;
  };

  // Format price with currency symbol
  const formatPrice = (usdPrice: number): string => {
    const convertedPrice = convertPrice(usdPrice);
    return `${selectedCurrency.symbol}${convertedPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Calculate totals in USD first
  const subtotalUSD = getTotalPrice();
  const selectedRate = shippingRates.find(r => r.id === shippingMethod);
  const shippingFeeUSD = selectedRate ? selectedRate.price : 25.00;
  const taxUSD = subtotalUSD * 0.075; // 7.5% VAT
  const totalUSD = subtotalUSD + shippingFeeUSD + taxUSD;

  // Convert to selected currency for display and payment
  const subtotal = convertPrice(subtotalUSD);
  const shippingFee = convertPrice(shippingFeeUSD);
  const tax = convertPrice(taxUSD);
  const total = convertPrice(totalUSD);

  // Fetch real-time shipping rates when country/postal code changes
  useEffect(() => {
    const fetchShippingRates = async () => {
      if (!buyerInfo.country || !buyerInfo.city) {
        // Set default rates if no location provided
        setShippingRates([
          {
            id: 'dhl-express',
            name: 'DHL Express',
            price: 25.00,
            delivery: '2-3 business days',
            logo: '🚀',
            productCode: 'P'
          },
          {
            id: 'dhl-standard',
            name: 'DHL Standard',
            price: 20.00,
            delivery: '5-7 business days',
            logo: '📦',
            productCode: 'N'
          }
        ]);
        if (!shippingMethod) setShippingMethod('dhl-express');
        return;
      }

      // For Nigeria, use local delivery options instead of DHL
      if (buyerInfo.country.toLowerCase() === 'nigeria') {
        const nigeriaRates = [
          {
            id: 'home-delivery',
            name: 'Home Delivery',
            price: 2500 / 1550, // Convert ₦2,500 to USD (rate: 1 USD = 1550 NGN)
            delivery: '3-5 business days',
            logo: '🏠',
            productCode: 'HOME',
            isNigeria: true
          },
          {
            id: 'warehouse-pickup',
            name: 'Pickup at Warehouse',
            price: 1500 / 1550, // Convert ₦1,500 to USD (rate: 1 USD = 1550 NGN)
            delivery: 'Available next business day',
            logo: '📍',
            productCode: 'PICKUP',
            isNigeria: true
          }
        ];
        setShippingRates(nigeriaRates);
        if (!shippingMethod) setShippingMethod('home-delivery');
        return;
      }

      setLoadingRates(true);
      try {
        const response = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/shipping/rates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken') || 'mock-jwt-development-token'}`
          },
          body: JSON.stringify({
            toCountry: buyerInfo.country,
            toPostalCode: buyerInfo.postalCode,
            toCity: buyerInfo.city,
            items: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price
            }))
          })
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Shipping rates received:', data);
          
          if (data.rates && data.rates.length > 0) {
            const formattedRates = data.rates.map((rate: any, index: number) => {
              const price = rate.totalPrice?.[0]?.price || (25 + index * 5);
              const deliveryDate = rate.deliveryCapabilities?.estimatedDeliveryDateAndTime;
              const daysUntilDelivery = deliveryDate 
                ? Math.ceil((new Date(deliveryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : 3 + index * 2;
              
              return {
                id: rate.productCode || `dhl-${index}`,
                name: rate.productName || `DHL Service ${index + 1}`,
                price: typeof price === 'number' ? price : parseFloat(price) || 25,
                delivery: `${daysUntilDelivery} business days`,
                logo: index === 0 ? '🚀' : '📦',
                productCode: rate.productCode || 'P',
                isMock: data.isMock
              };
            });
            
            setShippingRates(formattedRates);
            if (!shippingMethod && formattedRates.length > 0) {
              setShippingMethod(formattedRates[0].id);
            }
          }
        } else {
          // Use default rates on error
          setShippingRates([
            {
              id: 'dhl-express',
              name: 'DHL Express',
              price: 25.00,
              delivery: '2-3 business days',
              logo: '🚀',
              productCode: 'P'
            }
          ]);
          if (!shippingMethod) setShippingMethod('dhl-express');
        }
      } catch (error) {
        console.error('Error fetching shipping rates:', error);
        // Use default rates on error
        setShippingRates([
          {
            id: 'dhl-express',
            name: 'DHL Express',
            price: 25.00,
            delivery: '2-3 business days',
            logo: '🚀',
            productCode: 'P'
          }
        ]);
        if (!shippingMethod) setShippingMethod('dhl-express');
      } finally {
        setLoadingRates(false);
      }
    };

    fetchShippingRates();
  }, [buyerInfo.country, buyerInfo.postalCode, buyerInfo.city]);

  const paymentOptions = [
    {
      id: 'flutterwave',
      name: 'Flutterwave',
      description: 'Naira, Cards, USSD, Bank Transfer',
      logo: '💳',
      default: true
    },
    {
      id: 'payoneer',
      name: 'Payoneer',
      description: 'USD, EUR, Foreign Currency',
      logo: '🌍',
      default: false
    }
  ];

  const handleInputChange = (field: string, value: string) => {
    setBuyerInfo(prev => ({ ...prev, [field]: value }));
  };

  const handlePlaceOrder = async () => {
    // Validate required fields
    if (!buyerInfo.fullName || !buyerInfo.email || !buyerInfo.phone || !buyerInfo.street || !buyerInfo.city) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!buyerInfo.country) {
      toast.error('Please select a country');
      return;
    }

    if (!shippingMethod) {
      toast.error('Please select a shipping method');
      return;
    }

    console.log('🛒 Starting order placement process...');
    console.log('Cart items:', items);
    console.log('Buyer info:', buyerInfo);
    console.log('Payment method:', paymentMethod);
    console.log('Currency:', currency);
    console.log('Total amount:', total);

    setLoading(true);
    try {
      const selectedShippingRate = shippingRates.find(r => r.id === shippingMethod);
      
      // Create order directly in Supabase database
      console.log('📦 Creating order in Supabase...');
      
      // Generate order number (fallback - database should auto-generate)
      const generateOrderNumber = () => {
        const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `TP-${date}-${random}`;
      };

      // First, create the order record
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          buyer_name: buyerInfo.fullName,
          buyer_email: buyerInfo.email,
          order_number: generateOrderNumber(), // Auto-generates in DB, this is fallback
          status: 'pending',
          total_amount: totalUSD,
          subtotal: subtotalUSD,
          shipping_fee: shippingFeeUSD,
          tax_amount: taxUSD,
          currency: currency,
          payment_method: paymentMethod,
          payment_status: 'pending',
          shipping_method: selectedShippingRate?.name || 'DHL Express',
          shipping_address: JSON.stringify({
            fullName: buyerInfo.fullName,
            email: buyerInfo.email,
            phone: buyerInfo.phone,
            street: buyerInfo.street,
            city: buyerInfo.city,
            state: buyerInfo.state,
            country: buyerInfo.country,
            postalCode: buyerInfo.postalCode
          }),
          notes: buyerNote || null
        })
        .select()
        .single();

      if (orderError) {
        console.error('❌ Order creation failed:', orderError);
        toast.error(`Failed to create order: ${orderError.message}`);
        throw orderError;
      }

      console.log('✅ Order created successfully:', orderData);
      const orderId = orderData.id;

      // Create order items
      console.log('📦 Creating order items...');
      console.log('📝 Cart items for order:', JSON.stringify(items, null, 2));
      
      const orderItems = items.map(item => {
        const orderItem = {
          order_id: orderId,
          product_id: item.productId,
          seller_id: item.product?.seller_id || null,
          product_name: item.product?.name || 'Unknown Product',
          quantity: item.quantity,
          price: item.product?.price || 0,
          subtotal: (item.product?.price || 0) * item.quantity,
          image_url: item.product?.images?.[0] || null // FIX: products.images is an array, not a single field
        };
        
        console.log('📝 Mapped order item:', JSON.stringify(orderItem, null, 2));
        return orderItem;
      });
      
      console.log('📝 All order items to insert:', JSON.stringify(orderItems, null, 2));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('❌ Order items creation failed:', itemsError);
        // Try to delete the order if items creation failed
        await supabase.from('orders').delete().eq('id', orderId);
        toast.error(`Failed to create order items: ${itemsError.message}`);
        throw itemsError;
      }

      console.log('✅ Order items created successfully');

      // Clear the cart
      await clearCart();
      console.log('✅ Cart cleared');

      // Initialize payment if using Flutterwave
      if (paymentMethod === 'flutterwave') {
        toast.success('Order created! Initializing payment...');
        
        console.log('💳 Initializing Flutterwave payment...');
        
        // Build the redirect URL for after payment
        const baseUrl = window.location.origin;
        const redirectUrl = `${baseUrl}?page=order-confirmation&orderId=${orderId}`;
        
        // Use Flutterwave Inline payment (bypassing backend due to CORS issues)
        try {
          // Use Flutterwave test public key
          const FLW_PUBLIC_KEY = 'FLWPUBK_TEST-00e3d8c4956c2376c2d448fb8f52f89c-X';
          
          // Load Flutterwave script if not already loaded
          if (!window.FlutterwaveCheckout) {
            console.log('📥 Loading Flutterwave script...');
            const script = document.createElement('script');
            script.src = 'https://checkout.flutterwave.com/v3.js';
            script.async = true;
            document.body.appendChild(script);
            
            // Wait for script to load with timeout
            await new Promise((resolve, reject) => {
              const timeout = setTimeout(() => {
                reject(new Error('Flutterwave script load timeout'));
              }, 10000); // 10 second timeout
              
              script.onload = () => {
                clearTimeout(timeout);
                resolve(true);
              };
              script.onerror = () => {
                clearTimeout(timeout);
                reject(new Error('Failed to load Flutterwave script'));
              };
            });
          }
          
          console.log('✅ Flutterwave script loaded successfully');
          
          // Initialize Flutterwave payment modal
          window.FlutterwaveCheckout({
            public_key: FLW_PUBLIC_KEY,
            tx_ref: orderId,
            amount: total,
            currency: currency,
            payment_options: 'card,banktransfer,ussd,mobilemoney',
            customer: {
              email: buyerInfo.email,
              phone_number: buyerInfo.phone,
              name: buyerInfo.fullName,
            },
            customizations: {
              title: 'TradePassport',
              description: `Order #${orderId.substring(0, 8)}`,
              logo: 'https://images.unsplash.com/photo-1523206489230-c012c3c77d8c?w=100&h=100&fit=crop',
            },
            meta: {
              order_id: orderId,
              items: items.length,
              customer: buyerInfo.fullName
            },
            callback: async function(data: any) {
              console.log('💳 Payment callback received:', data);
              
              // Update order payment status in database
              if (data.status === 'successful') {
                try {
                  const { error } = await supabase
                    .from('orders')
                    .update({ 
                      payment_status: 'paid',
                      transaction_id: data.transaction_id,
                      flutterwave_ref: data.tx_ref
                    })
                    .eq('id', orderId);
                  
                  if (error) {
                    console.error('Error updating payment status:', error);
                  } else {
                    console.log('✅ Payment status updated to paid');
                  }
                } catch (error) {
                  console.error('Error updating order:', error);
                }
                
                toast.success('Payment successful!');
                onPageChange('order-confirmation', orderId);
              } else {
                toast.error('Payment was not successful');
                onPageChange('order-confirmation', orderId);
              }
            },
            onclose: function() {
              console.log('Payment modal closed');
              // User closed the payment modal, redirect to order confirmation anyway
              toast.info('Payment cancelled. You can complete payment from your order page.');
              setTimeout(() => {
                onPageChange('order-confirmation', orderId);
              }, 1500);
            }
          });
        } catch (error) {
          console.error('❌ Payment initialization error:', error);
          toast.warning('Unable to initialize payment. Order created successfully.');
          setTimeout(() => {
            onPageChange('order-confirmation', orderId);
          }, 1500);
        }
      } else {
        // Other payment methods - go straight to confirmation
        toast.success('Order placed successfully!');
        onPageChange('order-confirmation', orderId);
      }
      
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to place order: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to your cart before checking out</p>
            <Button onClick={() => onPageChange('products')} className="bg-[#2d5016] hover:bg-[#1f3810]">
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-200 p-4 sticky top-0 z-10">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => onPageChange('cart')}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-[#2d5016]">Checkout</h1>
            <p className="text-sm text-gray-600">{items.length} items</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 lg:py-8">
        {/* Desktop Header */}
        <div className="hidden lg:flex items-center space-x-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => onPageChange('cart')}
            className="text-gray-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-[#2d5016]">Checkout</h1>
            <p className="text-gray-600">Complete your order</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Main Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Buyer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-[#2d5016]" />
                  <span>Delivery Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={buyerInfo.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="John Doe"
                      className="rounded-lg border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={buyerInfo.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="john@example.com"
                      className="rounded-lg border-gray-300"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={buyerInfo.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+234 800 123 4567"
                    className="rounded-lg border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="street">Street Address *</Label>
                  <Input
                    id="street"
                    value={buyerInfo.street}
                    onChange={(e) => handleInputChange('street', e.target.value)}
                    placeholder="123 Main Street, Apartment 4B"
                    className="rounded-lg border-gray-300"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={buyerInfo.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Lagos"
                      className="rounded-lg border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={buyerInfo.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      placeholder="Lagos State"
                      className="rounded-lg border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Select value={buyerInfo.country} onValueChange={(value) => handleInputChange('country', value)}>
                      <SelectTrigger className="rounded-lg">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nigeria">Nigeria</SelectItem>
                        <SelectItem value="ghana">Ghana</SelectItem>
                        <SelectItem value="kenya">Kenya</SelectItem>
                        <SelectItem value="south-africa">South Africa</SelectItem>
                        <SelectItem value="usa">United States</SelectItem>
                        <SelectItem value="uk">United Kingdom</SelectItem>
                        <SelectItem value="canada">Canada</SelectItem>
                        <SelectItem value="dubai">Dubai</SelectItem>
                        <SelectItem value="uae">United Arab Emirates</SelectItem>
                        <SelectItem value="china">China</SelectItem>
                        <SelectItem value="turkey">Turkey</SelectItem>
                        <SelectItem value="germany">Germany</SelectItem>
                        <SelectItem value="france">France</SelectItem>
                        <SelectItem value="australia">Australia</SelectItem>
                        <SelectItem value="japan">Japan</SelectItem>
                        <SelectItem value="egypt">Egypt</SelectItem>
                        <SelectItem value="morocco">Morocco</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      value={buyerInfo.postalCode}
                      onChange={(e) => handleInputChange('postalCode', e.target.value)}
                      placeholder="100001"
                      className="rounded-lg border-gray-300"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-[#2d5016]" />
                  <span>Shipping Method</span>
                  {loadingRates && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#2d5016]"></div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingRates ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Calculating shipping rates...</p>
                  </div>
                ) : shippingRates.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Please enter your delivery address to see shipping options</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {shippingRates.some((r: any) => r.isNigeria) && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                        <p className="text-xs text-green-800">
                          🇳🇬 Local delivery within Nigeria - Choose your preferred option
                        </p>
                      </div>
                    )}
                    {shippingRates.some((r: any) => r.isMock) && !shippingRates.some((r: any) => r.isNigeria) && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                        <p className="text-xs text-blue-800">
                          💡 Using estimated shipping rates. Actual rates may vary.
                        </p>
                      </div>
                    )}
                    <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                      {shippingRates.map((option: any) => (
                        <div key={option.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-[#2d5016] transition-colors">
                          <RadioGroupItem value={option.id} id={option.id} />
                          <div className="flex-1 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl">{option.logo}</span>
                              <div>
                                <p className="font-medium">{option.name}</p>
                                <p className="text-sm text-gray-600">{option.delivery}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">{formatPrice(option.price)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="h-5 w-5 text-[#2d5016]" />
                  <span>Payment Method</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Currency Selector */}
                <div className="space-y-2">
                  <Label htmlFor="currency">Payment Currency *</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((curr) => (
                        <SelectItem key={curr.code} value={curr.code}>
                          {curr.symbol} {curr.name} ({curr.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">Choose your preferred currency for payment</p>
                </div>

                <Separator />

                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  {paymentOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-[#2d5016] transition-colors">
                      <RadioGroupItem value={option.id} id={option.id} />
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{option.logo}</span>
                        <div>
                          <p className="font-medium">{option.name}</p>
                          <p className="text-sm text-gray-600">{option.description}</p>
                        </div>
                        {option.default && (
                          <Badge className="bg-[#d2691e] text-white">Recommended</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                
                {/* Flutterwave Info */}
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>🔒 Secure payments powered by Flutterwave</strong><br />
                    We support payments in Naira, Cedis, USD, Pounds, Rands and major currencies worldwide. Your payment information is encrypted and secure.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Buyer's Note */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5 text-[#2d5016]" />
                  <span>Note for Seller</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="buyerNote">Add a note for the seller (optional)</Label>
                  <Textarea
                    id="buyerNote"
                    value={buyerNote}
                    onChange={(e) => setBuyerNote(e.target.value)}
                    placeholder="Special instructions, gift message, or any other notes for the seller..."
                    rows={4}
                    className="rounded-lg border-gray-300 resize-none"
                  />
                  <p className="text-xs text-gray-500">This note will be visible to the seller when processing your order.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Order Items */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3 p-2 border border-gray-100 rounded-lg">
                      <ImageWithFallback
                        src={item.product.images?.[0] || item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-md object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                        <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{formatPrice(item.product.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{selectedCurrency.symbol}{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{selectedCurrency.symbol}{shippingFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (7.5%)</span>
                    <span>{selectedCurrency.symbol}{tax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-[#2d5016]">{selectedCurrency.symbol}{total.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button 
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="w-full bg-[#2d5016] hover:bg-[#1f3810] text-white py-3 rounded-lg font-medium"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Processing...</span>
                      </div>
                    ) : (
                      `Place Order & Pay ${selectedCurrency.symbol}${total.toFixed(2)}`
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={() => onPageChange('cart')}
                    className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 py-3 rounded-lg"
                  >
                    Cancel and Return to Cart
                  </Button>
                </div>

                {/* Security Notice */}
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <Check className="h-4 w-4 text-green-600" />
                  <p className="text-xs text-green-700">
                    Secure checkout powered by industry-standard encryption
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}