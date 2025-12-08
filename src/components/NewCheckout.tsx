import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, CreditCard, Truck, MessageSquare, Check, ShieldCheck } from 'lucide-react';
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
import { PaymentVerification } from './PaymentVerification';

// Declare Flutterwave types
declare global {
  interface Window {
    FlutterwaveCheckout: (config: any) => void;
  }
}

interface NewCheckoutProps {
  onPageChange: (page: string, orderId?: string) => void;
}

export function NewCheckout({ onPageChange }: NewCheckoutProps) {
  const { items, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<'checkout' | 'payment' | 'verification'>('checkout');
  const [loading, setLoading] = useState(false);
  const [loadingRates, setLoadingRates] = useState(false);
  const [shippingRates, setShippingRates] = useState<any[]>([]);
  const [transactionRef, setTransactionRef] = useState<string>('');
  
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
  
  const [currency, setCurrency] = useState('USD');
  const [shippingMethod, setShippingMethod] = useState('');
  const [buyerNote, setBuyerNote] = useState('');

  const currencies = [
    { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rate: 1550 },
    { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 },
    { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', rate: 15.5 },
    { code: 'ZAR', symbol: 'R', name: 'South African Rand', rate: 18.5 },
    { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79 },
    { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92 },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', rate: 1.36 }
  ];

  const selectedCurrency = currencies.find(c => c.code === currency) || currencies[0];

  const convertPrice = (usdPrice: number): number => {
    return usdPrice * selectedCurrency.rate;
  };

  const formatPrice = (usdPrice: number): string => {
    const convertedPrice = convertPrice(usdPrice);
    return `${selectedCurrency.symbol}${convertedPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Calculate totals
  const subtotalUSD = getTotalPrice();
  const selectedRate = shippingRates.find(r => r.id === shippingMethod);
  const shippingFeeUSD = selectedRate ? selectedRate.price : 25.00;
  const taxUSD = subtotalUSD * 0.075;
  const totalUSD = subtotalUSD + shippingFeeUSD + taxUSD;

  const subtotal = convertPrice(subtotalUSD);
  const shippingFee = convertPrice(shippingFeeUSD);
  const tax = convertPrice(taxUSD);
  const total = convertPrice(totalUSD);

  // Fetch shipping rates
  useEffect(() => {
    const fetchShippingRates = async () => {
      if (!buyerInfo.country || !buyerInfo.city) {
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

      if (buyerInfo.country.toLowerCase() === 'nigeria') {
        const nigeriaRates = [
          {
            id: 'home-delivery',
            name: 'Home Delivery',
            price: 2500 / 1550,
            delivery: '3-5 business days',
            logo: '🏠',
            productCode: 'HOME',
            isNigeria: true
          },
          {
            id: 'warehouse-pickup',
            name: 'Pickup at Warehouse',
            price: 1500 / 1550,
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

      // Default international rates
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
    };

    fetchShippingRates();
  }, [buyerInfo.country, buyerInfo.city]);

  const handleInputChange = (field: string, value: string) => {
    setBuyerInfo(prev => ({ ...prev, [field]: value }));
  };

  const handlePayNow = async () => {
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

    setLoading(true);

    try {
      // Generate unique transaction reference
      const txRef = `TP-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      
      // Load Flutterwave script
      if (!window.FlutterwaveCheckout) {
        const script = document.createElement('script');
        script.src = 'https://checkout.flutterwave.com/v3.js';
        script.async = true;
        document.body.appendChild(script);
        
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Timeout')), 10000);
          script.onload = () => {
            clearTimeout(timeout);
            resolve(true);
          };
          script.onerror = () => {
            clearTimeout(timeout);
            reject(new Error('Failed to load'));
          };
        });
      }

      // Initialize Flutterwave payment
      window.FlutterwaveCheckout({
        public_key: 'FLWPUBK_TEST-00e3d8c4956c2376c2d448fb8f52f89c-X',
        tx_ref: txRef,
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
          description: 'Order Payment',
          logo: 'https://images.unsplash.com/photo-1523206489230-c012c3c77d8c?w=100&h=100&fit=crop',
        },
        callback: async function(data: any) {
          console.log('✅ Payment callback received:', data);
          
          if (data.status === 'successful' || data.status === 'completed') {
            // Set transaction ref and move to verification step
            setTransactionRef(data.transaction_id || txRef);
            setCurrentStep('verification');
            
            // Clear cart after successful payment
            await clearCart();
          } else {
            toast.error('Payment was not successful. Please try again.');
            setLoading(false);
          }
        },
        onclose: function() {
          console.log('Payment modal closed');
          setLoading(false);
        }
      });
      
    } catch (error) {
      console.error('Payment initialization error:', error);
      toast.error('Unable to initialize payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show verification screen
  if (currentStep === 'verification') {
    return (
      <PaymentVerification
        transactionRef={transactionRef}
        buyerInfo={{
          userId: user?.id,
          fullName: buyerInfo.fullName,
          email: buyerInfo.email,
          address: {
            fullName: buyerInfo.fullName,
            email: buyerInfo.email,
            phone: buyerInfo.phone,
            street: buyerInfo.street,
            city: buyerInfo.city,
            state: buyerInfo.state,
            country: buyerInfo.country,
            postalCode: buyerInfo.postalCode
          },
          notes: buyerNote
        }}
        cartItems={items}
        totalAmount={total}
        currency={currency}
        shippingDetails={{
          subtotalUSD,
          shippingFeeUSD,
          taxUSD,
          totalUSD,
          shippingMethod: selectedRate?.name || 'DHL Express'
        }}
        onSuccess={(orderId) => {
          toast.success('Order created successfully!');
          onPageChange('order-confirmation', orderId);
        }}
        onFailure={() => {
          setCurrentStep('checkout');
          toast.error('Payment verification failed. Please try again.');
        }}
      />
    );
  }

  // Show checkout form
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => onPageChange('cart')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Cart</span>
            </button>
            <h1 className="text-2xl font-bold text-[#2d5016]">Secure Checkout</h1>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <span>Secure</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#d4a574]" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={buyerInfo.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={buyerInfo.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={buyerInfo.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+234 800 000 0000"
                  />
                </div>

                <div>
                  <Label htmlFor="street">Street Address *</Label>
                  <Input
                    id="street"
                    value={buyerInfo.street}
                    onChange={(e) => handleInputChange('street', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={buyerInfo.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Lagos"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State/Province</Label>
                    <Input
                      id="state"
                      value={buyerInfo.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      placeholder="Lagos State"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      value={buyerInfo.postalCode}
                      onChange={(e) => handleInputChange('postalCode', e.target.value)}
                      placeholder="100001"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="country">Country *</Label>
                  <Select value={buyerInfo.country} onValueChange={(value) => handleInputChange('country', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Nigeria">Nigeria</SelectItem>
                      <SelectItem value="Ghana">Ghana</SelectItem>
                      <SelectItem value="Kenya">Kenya</SelectItem>
                      <SelectItem value="South Africa">South Africa</SelectItem>
                      <SelectItem value="United States">United States</SelectItem>
                      <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                      <SelectItem value="Canada">Canada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#d4a574]" />
                  Shipping Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingRates ? (
                  <div className="text-center py-4">
                    <div className="animate-spin h-8 w-8 border-2 border-[#d4a574] border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : (
                  <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                    <div className="space-y-3">
                      {shippingRates.map((rate) => (
                        <div
                          key={rate.id}
                          className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-all ${
                            shippingMethod === rate.id
                              ? 'border-[#d4a574] bg-[#fef9f3]'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setShippingMethod(rate.id)}
                        >
                          <RadioGroupItem value={rate.id} id={rate.id} />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{rate.logo}</span>
                                <div>
                                  <p className="font-medium">{rate.name}</p>
                                  <p className="text-sm text-gray-600">{rate.delivery}</p>
                                </div>
                              </div>
                              <p className="font-bold text-[#2d5016]">{formatPrice(rate.price)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                )}
              </CardContent>
            </Card>

            {/* Order Notes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-[#d4a574]" />
                  Order Notes (Optional)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Any special instructions for your order?"
                  rows={3}
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Currency Selector */}
                  <div>
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((curr) => (
                          <SelectItem key={curr.code} value={curr.code}>
                            {curr.symbol} {curr.code} - {curr.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  {/* Items */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.productId} className="flex gap-3">
                        <ImageWithFallback
                          src={item.product.images?.[0] || ''}
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.product.name}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium">{formatPrice(item.product.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>{formatPrice(subtotalUSD)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span>{formatPrice(shippingFeeUSD)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax (7.5%)</span>
                      <span>{formatPrice(taxUSD)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-[#2d5016]">{formatPrice(totalUSD)}</span>
                    </div>
                  </div>

                  <Button
                    onClick={handlePayNow}
                    disabled={loading}
                    className="w-full bg-[#d4a574] hover:bg-[#b8935f] text-white h-12 text-lg"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                        Processing...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Pay with Flutterwave
                      </span>
                    )}
                  </Button>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-800">
                      🔒 Your order will only be created after successful payment verification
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
