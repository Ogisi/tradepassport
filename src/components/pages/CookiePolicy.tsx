import React from 'react';
import { ArrowLeft, Cookie, Settings, BarChart3, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface CookiePolicyProps {
  onPageChange: (page: string) => void;
}

export function CookiePolicy({ onPageChange }: CookiePolicyProps) {
  const cookieTypes = [
    {
      icon: ShieldCheck,
      title: 'Essential Cookies',
      description: 'These cookies are necessary for the website to function and cannot be switched off.',
      examples: [
        'Authentication and security tokens',
        'Shopping cart contents',
        'Session identifiers',
        'User preferences and settings'
      ],
      required: true
    },
    {
      icon: BarChart3,
      title: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website.',
      examples: [
        'Page views and navigation patterns',
        'Time spent on pages',
        'Error messages encountered',
        'Device and browser information'
      ],
      required: false
    },
    {
      icon: Settings,
      title: 'Functional Cookies',
      description: 'These cookies enable enhanced functionality and personalization.',
      examples: [
        'Language preferences',
        'Currency selection',
        'Recently viewed products',
        'Saved filters and search preferences'
      ],
      required: false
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
            <Cookie className="h-10 w-10" />
            <h1 className="text-3xl md:text-4xl font-bold">Cookie Policy</h1>
          </div>
          <p className="text-white/90 max-w-3xl">
            Learn about how TradePassport uses cookies and similar technologies to improve your experience.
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
              <h2 className="text-xl font-semibold mb-4">What Are Cookies?</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Cookies are small text files that are placed on your device when you visit a website. They are 
                widely used to make websites work more efficiently and provide information to website owners.
              </p>
              <p className="text-gray-700 leading-relaxed">
                TradePassport uses cookies to enhance your browsing experience, remember your preferences, 
                and analyze how our platform is used. This policy explains what cookies we use and why.
              </p>
            </CardContent>
          </Card>

          {/* Cookie Types */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-[#2d5016]">Types of Cookies We Use</h2>
            
            {cookieTypes.map((type, index) => {
              const Icon = type.icon;
              return (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-[#2d5016]/10 rounded-lg flex items-center justify-center">
                          <Icon className="h-5 w-5 text-[#2d5016]" />
                        </div>
                        <span>{type.title}</span>
                      </div>
                      {type.required && (
                        <span className="text-sm font-normal bg-red-100 text-red-700 px-3 py-1 rounded-full">
                          Required
                        </span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{type.description}</p>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Examples:</p>
                      <ul className="space-y-2">
                        {type.examples.map((example, i) => (
                          <li key={i} className="flex items-start text-sm text-gray-700">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-1.5 mr-2 flex-shrink-0" />
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Third-Party Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>Third-Party Cookies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed mb-4">
                We work with trusted third-party services that may also set cookies on your device:
              </p>
              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900 mb-1">Flutterwave (Payment Processing)</p>
                  <p className="text-sm text-gray-700">
                    Used to process payments securely and prevent fraud during checkout.
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900 mb-1">DHL (Shipping)</p>
                  <p className="text-sm text-gray-700">
                    Used to calculate shipping rates and track deliveries.
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900 mb-1">Analytics Services</p>
                  <p className="text-sm text-gray-700">
                    Used to understand user behavior and improve our platform performance.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Managing Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>How to Manage Cookies</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed mb-4">
                You have the right to decide whether to accept or reject cookies. You can manage your 
                cookie preferences through your browser settings:
              </p>
              
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-gray-900 mb-2">Browser Settings</p>
                  <p className="text-sm text-gray-700 mb-2">
                    Most web browsers allow you to control cookies through their settings. Here's how:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-1.5 mr-2 flex-shrink-0" />
                      <span><strong>Chrome:</strong> Settings → Privacy and security → Cookies and other site data</span>
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-1.5 mr-2 flex-shrink-0" />
                      <span><strong>Firefox:</strong> Options → Privacy & Security → Cookies and Site Data</span>
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-1.5 mr-2 flex-shrink-0" />
                      <span><strong>Safari:</strong> Preferences → Privacy → Manage Website Data</span>
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2d5016] mt-1.5 mr-2 flex-shrink-0" />
                      <span><strong>Edge:</strong> Settings → Cookies and site permissions → Cookies and site data</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-900 font-medium mb-1">⚠️ Important Note</p>
                  <p className="text-sm text-yellow-800">
                    Blocking all cookies may prevent you from using certain features of TradePassport, 
                    such as adding items to your cart, completing purchases, or staying logged in.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cookie Duration */}
          <Card>
            <CardHeader>
              <CardTitle>How Long Do Cookies Last?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-gray-900 mb-1">Session Cookies</p>
                  <p className="text-sm text-gray-700">
                    Temporary cookies that are deleted when you close your browser. We use these for 
                    shopping cart functionality and user authentication.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-900 mb-1">Persistent Cookies</p>
                  <p className="text-sm text-gray-700">
                    These remain on your device until they expire or you delete them. We use these to 
                    remember your preferences and keep you logged in. Duration: typically 30 days to 1 year.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Updates */}
          <Card>
            <CardHeader>
              <CardTitle>Updates to This Policy</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                We may update this Cookie Policy from time to time to reflect changes in our practices or 
                for legal reasons. Any changes will be posted on this page with an updated "Last Updated" date. 
                We encourage you to review this policy periodically.
              </p>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="bg-[#2d5016] text-white">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-3">Questions About Cookies?</h3>
              <p className="mb-4 text-white/90">
                If you have questions about how we use cookies, please contact us:
              </p>
              <div className="space-y-2 text-white/90">
                <p>📧 Email: privacy@tradepassport.com</p>
                <p>📞 Phone: +234 800 TRADE PP</p>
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
