import React from 'react';
import { ArrowLeft, RotateCcw, Clock, CheckCircle, AlertTriangle, Package } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface ReturnsProps {
  onPageChange: (page: string) => void;
}

export function Returns({ onPageChange }: ReturnsProps) {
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
            <h1 className="text-3xl font-bold text-[#2d5016]">Returns & Refunds</h1>
            <p className="text-gray-600">Our policy for returns, exchanges, and refunds</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Overview */}
          <Card className="bg-[#f5f3f0] border-[#d2691e]">
            <CardHeader>
              <CardTitle>Return Policy Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                At TradePassport, we want you to be completely satisfied with your purchase. 
                If you're not happy with your order, we offer returns within specified timeframes 
                depending on the product category and seller's individual policy.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Important:</strong> Return policies may vary by seller. Always check the specific 
                  return policy for each product before purchasing.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Return Timeframes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-[#2d5016]" />
                <span>Return Timeframes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <Badge className="bg-green-100 text-green-800 mb-3">Standard Policy</Badge>
                  <h4 className="font-semibold mb-2">30 Days</h4>
                  <p className="text-sm text-gray-600">
                    Most fashion items, home decor, and crafts
                  </p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Badge className="bg-orange-100 text-orange-800 mb-3">Limited Return</Badge>
                  <h4 className="font-semibold mb-2">14 Days</h4>
                  <p className="text-sm text-gray-600">
                    Personalized items, food products, and beauty items
                  </p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Badge className="bg-red-100 text-red-800 mb-3">No Returns</Badge>
                  <h4 className="font-semibold mb-2">Final Sale</h4>
                  <p className="text-sm text-gray-600">
                    Custom orders, perishable goods, and digital items
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return Conditions */}
          <Card>
            <CardHeader>
              <CardTitle>Return Conditions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3 text-green-700">✅ Items Eligible for Return</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Items in original condition with tags attached</li>
                  <li>• Unused items in original packaging</li>
                  <li>• Items significantly different from description</li>
                  <li>• Damaged items (photos required as proof)</li>
                  <li>• Items that arrive defective or broken</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-3 text-red-700">❌ Items NOT Eligible for Return</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Custom or personalized items (unless defective)</li>
                  <li>• Items worn, used, or damaged by buyer</li>
                  <li>• Food products and perishable goods</li>
                  <li>• Items without original packaging or tags</li>
                  <li>• Digital downloads or virtual products</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* How to Return */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <RotateCcw className="h-5 w-5 text-[#2d5016]" />
                <span>How to Return an Item</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-[#2d5016] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <span>1</span>
                    </div>
                    <h4 className="font-semibold mb-2">Contact Seller</h4>
                    <p className="text-sm text-gray-600">Message the seller through your order page</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-[#d2691e] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <span>2</span>
                    </div>
                    <h4 className="font-semibold mb-2">Get Approval</h4>
                    <p className="text-sm text-gray-600">Seller reviews your return request</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-[#8b4513] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <span>3</span>
                    </div>
                    <h4 className="font-semibold mb-2">Ship Item</h4>
                    <p className="text-sm text-gray-600">Package and send item back to seller</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                      <span>4</span>
                    </div>
                    <h4 className="font-semibold mb-2">Get Refund</h4>
                    <p className="text-sm text-gray-600">Receive refund once seller confirms return</p>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h5 className="font-medium text-yellow-900 mb-2">Return Shipping</h5>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• Buyer typically pays return shipping costs</li>
                    <li>• Seller pays if item was damaged or not as described</li>
                    <li>• Use trackable shipping methods for protection</li>
                    <li>• Keep receipt and tracking information</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Refund Process */}
          <Card>
            <CardHeader>
              <CardTitle>Refund Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <Package className="h-5 w-5 text-blue-500 mt-1" />
                  <div>
                    <h4 className="font-semibold">Return Received</h4>
                    <p className="text-sm text-gray-600">Seller has 3 business days to inspect returned item</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                  <div>
                    <h4 className="font-semibold">Refund Approved</h4>
                    <p className="text-sm text-gray-600">Refund processed within 5-7 business days to original payment method</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <AlertTriangle className="h-5 w-5 text-orange-500 mt-1" />
                  <div>
                    <h4 className="font-semibold">Partial Refunds</h4>
                    <p className="text-sm text-gray-600">May apply if item shows signs of use or damage</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Special Cases */}
          <Card>
            <CardHeader>
              <CardTitle>Special Situations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Damaged or Defective Items</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Report within 3 days of delivery</li>
                    <li>• Provide photos of damage</li>
                    <li>• Full refund including shipping costs</li>
                    <li>• TradePassport may investigate the claim</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Lost or Undelivered Items</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Wait for maximum delivery time</li>
                    <li>• Contact seller first for resolution</li>
                    <li>• TradePassport will help if needed</li>
                    <li>• Full refund if item cannot be located</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Support */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                If you're having trouble with a return or need assistance, our support team is here to help.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Message Support</h4>
                  <p className="text-sm text-gray-600 mb-3">Get help through your account dashboard</p>
                  <Button variant="outline" size="sm">
                    Contact Support
                  </Button>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Email Us</h4>
                  <p className="text-sm text-gray-600 mb-3">support@tradepassport.com</p>
                  <Badge>Response within 24 hours</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}