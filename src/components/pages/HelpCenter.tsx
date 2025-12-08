import React, { useState } from 'react';
import { ArrowLeft, Search, HelpCircle, Package, CreditCard, Truck, RefreshCw, User, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';

interface HelpCenterProps {
  onPageChange: (page: string) => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  icon: any;
  title: string;
  questions: FAQItem[];
}

export function HelpCenter({ onPageChange }: HelpCenterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<string | null>(null);

  const categories: FAQCategory[] = [
    {
      icon: Package,
      title: 'Orders & Shipping',
      questions: [
        {
          question: 'How do I track my order?',
          answer: 'Once your order ships, you\'ll receive a tracking number via email. You can also track your orders by going to "My Orders" in your account dashboard. We use DHL for shipping, and you can track your package in real-time.'
        },
        {
          question: 'What are the shipping costs?',
          answer: 'Shipping costs are calculated in real-time based on your location, package weight, and dimensions using DHL rates. You\'ll see the exact shipping cost at checkout before completing your purchase.'
        },
        {
          question: 'How long does delivery take?',
          answer: 'Delivery times vary by location. Domestic orders within Nigeria typically take 3-5 business days. International orders can take 7-14 business days depending on customs and your location.'
        },
        {
          question: 'Can I change my shipping address?',
          answer: 'If your order hasn\'t shipped yet, contact us immediately at hello@tradepassport.com to update your address. Once shipped, address changes are not possible, but you can work with DHL to redirect the package.'
        }
      ]
    },
    {
      icon: CreditCard,
      title: 'Payments',
      questions: [
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major payment methods through Flutterwave, including credit/debit cards (Visa, Mastercard), bank transfers, mobile money, and USSD. All payments are secure and encrypted.'
        },
        {
          question: 'Is it safe to pay on TradePassport?',
          answer: 'Yes! We use Flutterwave, a PCI-DSS compliant payment processor, ensuring your payment information is encrypted and secure. We never store your full card details on our servers.'
        },
        {
          question: 'When will I be charged?',
          answer: 'You\'ll be charged immediately when you place your order. For marketplace products, we hold the payment and release it to sellers only after you confirm receipt or 14 days after delivery, whichever comes first.'
        },
        {
          question: 'Can I get a refund?',
          answer: 'Yes, we offer refunds for eligible returns within 30 days of delivery. The item must be unused and in its original condition. Digital products are non-refundable once downloaded. See our Returns page for full details.'
        }
      ]
    },
    {
      icon: User,
      title: 'Account',
      questions: [
        {
          question: 'How do I create an account?',
          answer: 'Click "Sign In" in the top right corner, then select "Sign Up". Enter your email, create a password, and provide your name. You\'ll receive a confirmation email to verify your account.'
        },
        {
          question: 'I forgot my password. What should I do?',
          answer: 'Click "Sign In", then click "Forgot Password?". Enter your email address, and we\'ll send you a link to reset your password. Check your spam folder if you don\'t see the email within a few minutes.'
        },
        {
          question: 'Can I have both buyer and seller accounts?',
          answer: 'Yes! TradePassport supports multi-role users. You can be a buyer, marketplace seller, and digital products publisher all with the same account. Access different dashboards from your account menu.'
        },
        {
          question: 'How do I delete my account?',
          answer: 'To delete your account, go to Account Settings and scroll to the bottom. Click "Delete Account" and confirm. Note that this action is permanent and will delete all your data, order history, and seller information.'
        }
      ]
    },
    {
      icon: Truck,
      title: 'Selling',
      questions: [
        {
          question: 'How do I become a seller?',
          answer: 'Click "Start Selling" in the navigation menu or footer. Complete the seller onboarding process, including business verification and payment information. Once approved, you can start listing products.'
        },
        {
          question: 'What are the seller fees?',
          answer: 'We charge a 10% commission on marketplace products and 3.5% + ₦200 on digital products. Payment processing fees are included. There are no listing fees or monthly charges.'
        },
        {
          question: 'When do I get paid?',
          answer: 'For marketplace products, payments are released 14 days after delivery or when the buyer confirms receipt, whichever comes first. For digital products, payment is released immediately after purchase minus our commission.'
        },
        {
          question: 'Do I need to verify my business?',
          answer: 'Yes, all sellers must complete business verification by uploading required documents (business registration, ID, etc.). This helps build trust and ensures compliance with regulations.'
        }
      ]
    },
    {
      icon: RefreshCw,
      title: 'Returns & Refunds',
      questions: [
        {
          question: 'What is your return policy?',
          answer: 'We accept returns within 30 days of delivery for most marketplace products. Items must be unused, in original packaging, and in resalable condition. Some items like perishables and custom-made products are non-returnable.'
        },
        {
          question: 'How do I initiate a return?',
          answer: 'Go to "My Orders", find the order you want to return, and click "Request Return". Select a reason, provide details, and submit. We\'ll review your request and provide return instructions within 48 hours.'
        },
        {
          question: 'How long do refunds take?',
          answer: 'Once we receive and approve your return, refunds are processed within 5-7 business days. The refund will be credited to your original payment method. Bank processing times may vary.'
        },
        {
          question: 'What if I receive a damaged item?',
          answer: 'Contact us immediately at hello@tradepassport.com with photos of the damage. We\'ll arrange a replacement or full refund, including return shipping costs. Damaged item claims must be made within 48 hours of delivery.'
        }
      ]
    }
  ];

  const toggleQuestion = (categoryIndex: number, questionIndex: number) => {
    const key = `${categoryIndex}-${questionIndex}`;
    setExpandedIndex(expandedIndex === key ? null : key);
  };

  const filteredCategories = categories.map(category => ({
    ...category,
    questions: category.questions.filter(
      q => q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
           q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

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
            <HelpCircle className="h-10 w-10" />
            <h1 className="text-3xl md:text-4xl font-bold">Help Center</h1>
          </div>
          <p className="text-white/90 max-w-3xl mb-6">
            Find answers to common questions or contact our support team for assistance.
          </p>

          {/* Search */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search for help..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/60"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {searchQuery && filteredCategories.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <HelpCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No results found</h3>
                <p className="text-gray-600 mb-4">
                  We couldn't find any answers matching "{searchQuery}"
                </p>
                <Button onClick={() => onPageChange('contact')} className="bg-[#2d5016]">
                  Contact Support
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {(searchQuery ? filteredCategories : categories).map((category, categoryIndex) => {
                const Icon = category.icon;
                return (
                  <div key={categoryIndex}>
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-10 h-10 bg-[#2d5016] rounded-lg flex items-center justify-center">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-[#2d5016]">{category.title}</h2>
                    </div>

                    <div className="space-y-3">
                      {category.questions.map((question, questionIndex) => {
                        const isExpanded = expandedIndex === `${categoryIndex}-${questionIndex}`;
                        return (
                          <Card key={questionIndex} className="overflow-hidden">
                            <button
                              onClick={() => toggleQuestion(categoryIndex, questionIndex)}
                              className="w-full text-left p-4 hover:bg-gray-50 transition-colors flex items-center justify-between"
                            >
                              <span className="font-medium pr-4">{question.question}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-5 w-5 text-[#2d5016] flex-shrink-0" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-gray-400 flex-shrink-0" />
                              )}
                            </button>
                            {isExpanded && (
                              <CardContent className="px-4 pb-4 pt-0">
                                <p className="text-gray-700 leading-relaxed">{question.answer}</p>
                              </CardContent>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Contact Support Card */}
          <Card className="mt-8 bg-[#2d5016] text-white">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Still need help?</h3>
                  <p className="text-white/90 mb-4">
                    Our support team is here to help you with any questions or concerns.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={() => onPageChange('contact')}
                      variant="secondary"
                      className="bg-white text-[#2d5016] hover:bg-white/90"
                    >
                      Contact Support
                    </Button>
                    <Button
                      onClick={() => window.location.href = 'mailto:hello@tradepassport.com'}
                      variant="outline"
                      className="border-white text-white hover:bg-white/10"
                    >
                      Email Us
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
