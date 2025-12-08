import React from 'react';
import { ArrowLeft, Shield, CreditCard, Truck, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface TermsOfServiceProps {
  onPageChange: (page: string) => void;
}

export function TermsOfService({ onPageChange }: TermsOfServiceProps) {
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
            <h1 className="text-3xl font-bold text-[#2d5016]">Terms of Service</h1>
            <p className="text-gray-600">Last updated: February 2024</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Introduction */}
          <Card>
            <CardHeader>
              <CardTitle>Welcome to TradePassport</CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <p>
                These Terms of Service ("Terms") govern your use of TradePassport, an African marketplace platform
                connecting local artisans and farmers with global customers. By using our platform, you agree to these terms.
              </p>
            </CardContent>
          </Card>

          {/* For Sellers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-[#2d5016]" />
                <span>For Sellers</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Account Requirements</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>You must be 18 years or older to create a seller account</li>
                  <li>Provide accurate and complete identification documents</li>
                  <li>Business sellers must provide valid business registration</li>
                  <li>Maintain current contact and banking information</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center space-x-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Payment Terms</span>
                </h4>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <ul className="list-disc list-inside space-y-2 text-blue-800">
                    <li><strong>Payment Hold Policy:</strong> All payments are held securely until goods are delivered to customers</li>
                    <li><strong>Release Timeline:</strong> Funds are released after customer confirmation or 7 days post-delivery</li>
                    <li><strong>Transaction Fees:</strong> 3.5% transaction fee + payment processing fees apply</li>
                    <li><strong>Payout Schedule:</strong> Weekly, bi-weekly, or monthly as configured in your settings</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center space-x-2">
                  <Truck className="h-4 w-4" />
                  <span>Shipping & Returns</span>
                </h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>You are responsible for accurate shipping times and costs</li>
                  <li>Must honor return policy as stated in product listings</li>
                  <li>Refunds may be required for damaged or misrepresented items</li>
                  <li>TradePassport may withhold payments for disputed returns</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Product Standards</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>All products must be authentic and as described</li>
                  <li>No counterfeit or prohibited items</li>
                  <li>High-quality product photos and accurate descriptions required</li>
                  <li>Must comply with applicable laws and regulations</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* For Buyers */}
          <Card>
            <CardHeader>
              <CardTitle>For Buyers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Purchase Terms</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Payment is processed immediately upon order placement</li>
                  <li>Orders cannot be cancelled once payment is confirmed</li>
                  <li>Shipping times are estimates provided by sellers</li>
                  <li>You are responsible for providing accurate delivery information</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Returns & Refunds</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Return policies vary by seller and product type</li>
                  <li>Return requests must be made within the specified time frame</li>
                  <li>Items must be returned in original condition</li>
                  <li>Refunds processed within 5-10 business days after return approval</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Platform Policies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                <span>Platform Policies</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Prohibited Activities</h4>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Fraud, misrepresentation, or deceptive practices</li>
                  <li>Selling counterfeit or prohibited items</li>
                  <li>Manipulating reviews or ratings</li>
                  <li>Circumventing platform fees or policies</li>
                  <li>Harassment or inappropriate communication</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Account Suspension</h4>
                <p className="text-gray-700 mb-2">
                  TradePassport reserves the right to suspend or terminate accounts for:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Violation of these terms</li>
                  <li>Multiple customer complaints</li>
                  <li>Suspicious or fraudulent activity</li>
                  <li>Failure to provide required documentation</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Limitation of Liability */}
          <Card>
            <CardHeader>
              <CardTitle>Limitation of Liability</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                TradePassport acts as a marketplace platform connecting buyers and sellers. We are not responsible for:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Quality, safety, or legality of products listed</li>
                <li>Truth or accuracy of product descriptions</li>
                <li>Ability of sellers to complete transactions</li>
                <li>Shipping delays or damages</li>
                <li>Disputes between buyers and sellers</li>
              </ul>
            </CardContent>
          </Card>

          {/* Changes to Terms */}
          <Card>
            <CardHeader>
              <CardTitle>Changes to These Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">
                We may update these Terms of Service from time to time. We will notify users of significant changes
                via email or platform notification. Continued use of the platform after changes constitutes acceptance
                of the new terms.
              </p>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">
                If you have questions about these Terms of Service, please contact us at:
              </p>
              <div className="mt-4 space-y-2">
                <p><strong>Email:</strong> legal@tradepassport.com</p>
                <p><strong>Address:</strong> TradePassport Legal Team, Lagos, Nigeria</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}