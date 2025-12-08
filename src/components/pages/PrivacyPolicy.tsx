import React from 'react';
import { ArrowLeft, Shield, Eye, Lock, UserCheck, Database, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface PrivacyPolicyProps {
  onPageChange: (page: string) => void;
}

export function PrivacyPolicy({ onPageChange }: PrivacyPolicyProps) {
  const sections = [
    {
      icon: Database,
      title: 'Information We Collect',
      content: [
        'Account information (name, email, phone number)',
        'Transaction and payment details',
        'Shipping and billing addresses',
        'Product browsing and purchase history',
        'Device and browser information',
        'Communication preferences'
      ]
    },
    {
      icon: Eye,
      title: 'How We Use Your Information',
      content: [
        'Process and fulfill your orders',
        'Communicate about your purchases and account',
        'Improve our products and services',
        'Personalize your shopping experience',
        'Prevent fraud and ensure platform security',
        'Comply with legal obligations'
      ]
    },
    {
      icon: Shield,
      title: 'Data Protection',
      content: [
        'Industry-standard encryption for data transmission',
        'Secure storage of personal information',
        'Regular security audits and updates',
        'Limited access to personal data by authorized personnel',
        'Compliance with GDPR and other data protection regulations'
      ]
    },
    {
      icon: UserCheck,
      title: 'Your Rights',
      content: [
        'Access your personal data at any time',
        'Request correction of inaccurate information',
        'Request deletion of your data',
        'Opt-out of marketing communications',
        'Export your data in a portable format',
        'Lodge complaints with supervisory authorities'
      ]
    },
    {
      icon: Lock,
      title: 'Data Sharing',
      content: [
        'We never sell your personal information',
        'Share data with sellers only for order fulfillment',
        'Use trusted payment processors (Flutterwave)',
        'Share with shipping partners (DHL) for deliveries',
        'May share anonymized data for analytics',
        'Comply with legal requests from authorities'
      ]
    },
    {
      icon: Mail,
      title: 'Cookies & Tracking',
      content: [
        'Essential cookies for platform functionality',
        'Analytics cookies to improve user experience',
        'Preference cookies to remember your settings',
        'You can manage cookie preferences in your browser',
        'Some features may not work if cookies are disabled'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#2d5016] text-white py-8 md:py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => onPageChange('home')}
            className="text-white hover:bg-white/10 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="h-10 w-10" />
            <h1 className="text-3xl md:text-4xl font-bold">Privacy Policy</h1>
          </div>
          <p className="text-white/90 max-w-3xl">
            Your privacy is important to us. This policy explains how TradePassport collects, uses, 
            and protects your personal information.
          </p>
          <p className="text-white/80 text-sm mt-2">Last Updated: November 5, 2025</p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Introduction */}
          <Card>
            <CardContent className="p-6">
              <p className="text-gray-700 leading-relaxed mb-4">
                TradePassport ("we," "our," or "us") is committed to protecting your privacy and ensuring 
                transparency in how we handle your personal information. This Privacy Policy applies to all 
                services offered through our e-commerce marketplace platform connecting African artisans and 
                farmers with global customers.
              </p>
              <p className="text-gray-700 leading-relaxed">
                By using TradePassport, you agree to the collection and use of information in accordance with 
                this policy. If you do not agree with our policies and practices, please do not use our services.
              </p>
            </CardContent>
          </Card>

          {/* Sections */}
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#2d5016]/10 rounded-lg flex items-center justify-center">
                      <Icon className="h-5 w-5 text-[#2d5016]" />
                    </div>
                    <span>{section.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {section.content.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-2 mr-3 flex-shrink-0" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}

          {/* Data Retention */}
          <Card>
            <CardHeader>
              <CardTitle>Data Retention</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed mb-4">
                We retain your personal information only for as long as necessary to fulfill the purposes 
                outlined in this Privacy Policy, unless a longer retention period is required or permitted by law.
              </p>
              <ul className="space-y-2 text-gray-700">
                <li>• Account data: Retained while your account is active</li>
                <li>• Transaction records: Retained for 7 years for tax and legal purposes</li>
                <li>• Marketing data: Retained until you opt-out</li>
                <li>• Analytics data: Anonymized and retained indefinitely</li>
              </ul>
            </CardContent>
          </Card>

          {/* Children's Privacy */}
          <Card>
            <CardHeader>
              <CardTitle>Children's Privacy</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                TradePassport is not intended for children under the age of 18. We do not knowingly collect 
                personal information from children under 18. If you are a parent or guardian and believe your 
                child has provided us with personal information, please contact us immediately, and we will 
                take steps to remove such information.
              </p>
            </CardContent>
          </Card>

          {/* Policy Updates */}
          <Card>
            <CardHeader>
              <CardTitle>Policy Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                We may update this Privacy Policy from time to time to reflect changes in our practices or 
                for legal, regulatory, or operational reasons. We will notify you of any material changes by 
                posting the new Privacy Policy on this page and updating the "Last Updated" date. We encourage 
                you to review this Privacy Policy periodically.
              </p>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="bg-[#2d5016] text-white">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-3">Questions About Privacy?</h3>
              <p className="mb-4 text-white/90">
                If you have any questions, concerns, or requests regarding this Privacy Policy or our 
                data practices, please contact us:
              </p>
              <div className="space-y-2 text-white/90">
                <p>📧 Email: privacy@tradepassport.com</p>
                <p>📞 Phone: +234 800 TRADE PP</p>
                <p>📍 Address: TradePassport Ltd, Lagos, Nigeria</p>
              </div>
            </CardContent>
          </Card>

          {/* Back Button */}
          <div className="text-center pt-4">
            <Button
              onClick={() => onPageChange('home')}
              className="bg-[#2d5016] hover:bg-[#1f3810]"
            >
              Return to Homepage
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
