import React from 'react';
import { ArrowLeft, UserPlus, Upload, ShoppingCart, Truck, DollarSign, Shield, Star, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface HowItWorksProps {
  onPageChange: (page: string) => void;
}

export function HowItWorks({ onPageChange }: HowItWorksProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => onPageChange('home')}
            className="text-gray-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-[#2d5016]">How TradePassport Works</h1>
            <p className="text-gray-600">Your guide to buying and selling on our African marketplace</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto space-y-12">
          {/* For Sellers */}
          <section>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-[#2d5016] mb-4">For Sellers</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Join thousands of African artisans and entrepreneurs reaching global markets
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Step 1 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#2d5016] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <UserPlus className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">1. Sign Up</h3>
                  <p className="text-sm text-gray-600">
                    Create your seller account and choose individual or business type
                  </p>
                </CardContent>
              </Card>

              {/* Step 2 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#d2691e] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">2. Get Verified</h3>
                  <p className="text-sm text-gray-600">
                    Upload identification documents for account verification
                  </p>
                </CardContent>
              </Card>

              {/* Step 3 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#8b4513] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Upload className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">3. List Products</h3>
                  <p className="text-sm text-gray-600">
                    Add your products with photos, descriptions, and pricing
                  </p>
                </CardContent>
              </Card>

              {/* Step 4 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <DollarSign className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">4. Start Selling</h3>
                  <p className="text-sm text-gray-600">
                    Receive orders and get paid after delivery confirmation
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Seller Benefits */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Why Sell on TradePassport?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                    <div>
                      <h4 className="font-semibold">Global Reach</h4>
                      <p className="text-sm text-gray-600">Access customers worldwide interested in authentic African products</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                    <div>
                      <h4 className="font-semibold">Secure Payments</h4>
                      <p className="text-sm text-gray-600">Protected transactions with funds held until delivery</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                    <div>
                      <h4 className="font-semibold">Marketing Support</h4>
                      <p className="text-sm text-gray-600">Featured listings and promotional opportunities</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* For Buyers */}
          <section>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-[#2d5016] mb-4">For Buyers</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Discover authentic African products and support local artisans
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Step 1 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#2d5016] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">1. Browse & Shop</h3>
                  <p className="text-sm text-gray-600">
                    Explore categories and find unique African products
                  </p>
                </CardContent>
              </Card>

              {/* Step 2 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#d2691e] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <DollarSign className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">2. Secure Payment</h3>
                  <p className="text-sm text-gray-600">
                    Pay safely with protected checkout and buyer guarantee
                  </p>
                </CardContent>
              </Card>

              {/* Step 3 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-[#8b4513] text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Truck className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">3. Track Delivery</h3>
                  <p className="text-sm text-gray-600">
                    Monitor your order status and receive updates
                  </p>
                </CardContent>
              </Card>

              {/* Step 4 */}
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold mb-2">4. Rate & Review</h3>
                  <p className="text-sm text-gray-600">
                    Share your experience and help other buyers
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Payment & Security */}
          <section>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-[#2d5016]" />
                  <span>Payment Security & Protection</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold mb-3 text-[#2d5016]">For Sellers</h4>
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 className="font-medium text-blue-900 mb-2">Payment Hold Policy</h5>
                        <p className="text-sm text-blue-800">
                          Payments are securely held until goods are delivered to protect both buyers and sellers.
                          Funds are released after customer confirmation or 7 days post-delivery.
                        </p>
                      </div>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Guaranteed payment upon successful delivery</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Protection against fraudulent orders</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Transparent fee structure (3.5% + processing)</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3 text-[#2d5016]">For Buyers</h4>
                    <div className="space-y-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h5 className="font-medium text-green-900 mb-2">Buyer Protection</h5>
                        <p className="text-sm text-green-800">
                          Your payment is protected until you receive your order. If items don't match the description
                          or arrive damaged, you're covered by our return policy.
                        </p>
                      </div>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Money-back guarantee for eligible returns</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Secure payment processing</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Dispute resolution support</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <Card className="bg-[#f5f3f0] border-[#d2691e]">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-[#2d5016] mb-4">Ready to Get Started?</h2>
                <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
                  Join TradePassport today and be part of Africa's growing digital marketplace
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    onClick={() => onPageChange('sell')}
                    className="bg-[#2d5016] hover:bg-[#1f3810]"
                  >
                    Start Selling
                  </Button>
                  <Button 
                    onClick={() => onPageChange('home')}
                    variant="outline"
                    className="border-[#2d5016] text-[#2d5016]"
                  >
                    Browse Products
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}