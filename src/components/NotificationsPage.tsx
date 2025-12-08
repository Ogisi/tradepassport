import React, { useState, useEffect } from 'react';
import { Bell, ArrowLeft, Mail, Smartphone, Package, DollarSign, MessageSquare, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';

interface NotificationsPageProps {
  onPageChange: (page: string) => void;
}

interface NotificationSettings {
  email_orders: boolean;
  email_promotions: boolean;
  email_newsletters: boolean;
  email_messages: boolean;
  push_orders: boolean;
  push_messages: boolean;
  push_promotions: boolean;
  sms_delivery: boolean;
  sms_orders: boolean;
  seller_new_orders: boolean;
  seller_reviews: boolean;
  seller_payments: boolean;
  seller_analytics: boolean;
}

export function NotificationsPage({ onPageChange }: NotificationsPageProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_orders: true,
    email_promotions: true,
    email_newsletters: false,
    email_messages: true,
    push_orders: true,
    push_messages: true,
    push_promotions: false,
    sms_delivery: true,
    sms_orders: false,
    seller_new_orders: true,
    seller_reviews: true,
    seller_payments: true,
    seller_analytics: false
  });

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notification_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) {
        setSettings(data);
      }
    } catch (error: any) {
      console.error('Error loading notification settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: keyof NotificationSettings) => {
    const newValue = !settings[key];
    setSettings(prev => ({ ...prev, [key]: newValue }));

    try {
      const { data, error } = await supabase
        .from('notification_settings')
        .upsert({
          user_id: user?.id,
          ...settings,
          [key]: newValue
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;
      toast.success('Notification preferences updated');
    } catch (error: any) {
      console.error('Error updating settings:', error);
      // Revert on error
      setSettings(prev => ({ ...prev, [key]: !newValue }));
      toast.error('Failed to update preferences');
    }
  };

  const notificationCategories = [
    {
      title: 'Email Notifications',
      icon: Mail,
      items: [
        { key: 'email_orders' as const, label: 'Order Updates', description: 'Order confirmations, shipping updates, and delivery notifications' },
        { key: 'email_messages' as const, label: 'Messages', description: 'New messages from sellers and support' },
        { key: 'email_promotions' as const, label: 'Promotions & Deals', description: 'Special offers and exclusive discounts' },
        { key: 'email_newsletters' as const, label: 'Newsletter', description: 'Weekly digest of new products and marketplace updates' }
      ]
    },
    {
      title: 'Push Notifications',
      icon: Smartphone,
      items: [
        { key: 'push_orders' as const, label: 'Order Updates', description: 'Real-time order status updates' },
        { key: 'push_messages' as const, label: 'Messages', description: 'Instant message notifications' },
        { key: 'push_promotions' as const, label: 'Promotions', description: 'Flash sales and limited-time offers' }
      ]
    },
    {
      title: 'SMS Notifications',
      icon: MessageSquare,
      items: [
        { key: 'sms_orders' as const, label: 'Order Confirmations', description: 'SMS confirmation when you place an order' },
        { key: 'sms_delivery' as const, label: 'Delivery Updates', description: 'SMS alerts for delivery status' }
      ]
    }
  ];

  const sellerNotifications = user?.isSeller || user?.isBookSeller ? [
    {
      title: 'Seller Notifications',
      icon: TrendingUp,
      items: [
        { key: 'seller_new_orders' as const, label: 'New Orders', description: 'Get notified when you receive new orders' },
        { key: 'seller_reviews' as const, label: 'Customer Reviews', description: 'Alerts when customers leave reviews' },
        { key: 'seller_payments' as const, label: 'Payment Updates', description: 'Payment releases and transaction updates' },
        { key: 'seller_analytics' as const, label: 'Weekly Analytics', description: 'Weekly summary of your sales performance' }
      ]
    }
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange('account')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-[#2d5016]">Notification Preferences</h1>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d5016] mx-auto"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Notification Categories */}
            {[...notificationCategories, ...sellerNotifications].map((category, index) => {
              const Icon = category.icon;
              return (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Icon className="h-5 w-5 text-[#2d5016]" />
                      <span>{category.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {category.items.map((item, itemIndex) => (
                      <div key={item.key}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1 pr-4">
                            <Label htmlFor={item.key} className="font-medium cursor-pointer">
                              {item.label}
                            </Label>
                            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          </div>
                          <Switch
                            id={item.key}
                            checked={settings[item.key]}
                            onCheckedChange={() => handleToggle(item.key)}
                          />
                        </div>
                        {itemIndex < category.items.length - 1 && <Separator className="mt-4" />}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}

            {/* Info Card */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-start space-x-3">
                  <Bell className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">About Notifications</h3>
                    <p className="text-sm text-blue-800">
                      We respect your privacy and communication preferences. You can change these settings anytime. 
                      Important account and security notifications will always be sent regardless of your preferences.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
