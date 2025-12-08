import React from 'react';
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle, Star, Package, Camera } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface SellerGuidelinesProps {
  onPageChange: (page: string) => void;
}

export function SellerGuidelines({ onPageChange }: SellerGuidelinesProps) {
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
            <h1 className="text-3xl font-bold text-[#2d5016]">Seller Guidelines</h1>
            <p className="text-gray-600">Best practices for successful selling on TradePassport</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Quick Start */}
          <Card className="bg-[#f5f3f0] border-[#d2691e]">
            <CardHeader>
              <CardTitle>Quick Start Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Complete account verification</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Upload high-quality product photos</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Write detailed product descriptions</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Set competitive pricing</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Configure shipping options</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Set up payment information</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Product Listing Standards */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-[#2d5016]" />
                <span>Product Listing Standards</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center space-x-2">
                  <Camera className="h-4 w-4" />
                  <span>Product Photos</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium text-green-700 mb-2">✅ Do</h5>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• Use high-resolution images (minimum 800x800px)</li>
                      <li>• Show multiple angles and close-up details</li>
                      <li>• Use natural lighting and clean backgrounds</li>
                      <li>• Include lifestyle shots showing products in use</li>
                      <li>• Show scale with size reference objects</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-red-700 mb-2">❌ Don't</h5>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• Use blurry or pixelated images</li>
                      <li>• Add watermarks or logos</li>
                      <li>• Show products on cluttered backgrounds</li>
                      <li>• Use stock photos from other sources</li>
                      <li>• Include text overlays on images</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Product Descriptions</h4>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <h5 className="font-medium text-blue-900 mb-2">Essential Information to Include:</h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Materials used and origin</li>
                    <li>• Dimensions and weight</li>
                    <li>• Care and maintenance instructions</li>
                    <li>• Cultural significance or story behind the product</li>
                    <li>• Customization options if available</li>
                  </ul>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h5 className="font-medium text-green-900 mb-2">Good Example</h5>
                    <p className="text-sm text-green-800">
                      "Handwoven Kente cloth from Ghana, 100% cotton, 2m x 1.5m. 
                      Features traditional Adinkra symbols representing wisdom and strength. 
                      Machine washable, gentle cycle. Each piece is unique with slight variations."
                    </p>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h5 className="font-medium text-red-900 mb-2">Poor Example</h5>
                    <p className="text-sm text-red-800">
                      "Nice cloth from Africa. Good quality. Buy now!"
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Research Competitive Prices</h4>
                  <p className="text-sm text-gray-600">
                    Check similar products on TradePassport and other platforms to price competitively.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Consider All Costs</h4>
                  <p className="text-sm text-gray-600">
                    Factor in materials, labor, shipping, and TradePassport fees (3.5%) in your pricing.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Value Your Craftsmanship</h4>
                  <p className="text-sm text-gray-600">
                    Don't undervalue handmade items. Customers appreciate authentic, quality craftsmanship.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Best Practices */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Best Practices</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Packaging</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Use sturdy packaging materials</li>
                    <li>• Wrap fragile items carefully</li>
                    <li>• Include a thank-you note or care instructions</li>
                    <li>• Brand your packaging when possible</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Processing Time</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Set realistic processing times</li>
                    <li>• Ship orders promptly</li>
                    <li>• Communicate delays immediately</li>
                    <li>• Provide tracking information when available</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Service */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-500" />
                <span>Customer Service Excellence</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Communication</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Respond to messages within 24 hours</li>
                    <li>• Be professional and friendly</li>
                    <li>• Answer questions thoroughly</li>
                    <li>• Proactively update customers on order status</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Handling Issues</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Address problems promptly and fairly</li>
                    <li>• Offer solutions, not excuses</li>
                    <li>• Honor your return policy</li>
                    <li>• Learn from feedback to improve</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Prohibited Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span>Prohibited Items</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-red-900 mb-2">Items NOT allowed on TradePassport:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ul className="space-y-1 text-sm text-red-800">
                    <li>• Counterfeit or replica items</li>
                    <li>• Weapons or dangerous items</li>
                    <li>• Illegal drugs or substances</li>
                    <li>• Live animals or animal products from endangered species</li>
                  </ul>
                  <ul className="space-y-1 text-sm text-red-800">
                    <li>• Stolen or fraudulent items</li>
                    <li>• Items that promote hate or discrimination</li>
                    <li>• Adult content or services</li>
                    <li>• Items that violate intellectual property rights</li>
                  </ul>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Violating these guidelines may result in listing removal or account suspension.
              </p>
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Standards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Star className="h-8 w-8" />
                  </div>
                  <h4 className="font-semibold">Maintain High Ratings</h4>
                  <p className="text-sm text-gray-600 mt-2">
                    Aim for 4.5+ star average rating
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="h-8 w-8" />
                  </div>
                  <h4 className="font-semibold">Fast Shipping</h4>
                  <p className="text-sm text-gray-600 mt-2">
                    Ship within your stated processing time
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h4 className="font-semibold">Order Accuracy</h4>
                  <p className="text-sm text-gray-600 mt-2">
                    Minimize returns and complaints
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <Card className="bg-[#f5f3f0] border-[#d2691e]">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold text-[#2d5016] mb-4">Ready to Start Selling?</h2>
              <p className="text-gray-700 mb-6">
                Follow these guidelines to build a successful business on TradePassport
              </p>
              <Button 
                onClick={() => onPageChange('sell')}
                className="bg-[#2d5016] hover:bg-[#1f3810]"
              >
                Create Seller Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}