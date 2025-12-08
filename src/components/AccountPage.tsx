import React, { useState, useEffect } from 'react';
import { User, Settings, Package, CreditCard, MapPin, Bell, LogOut, Edit, ChevronRight, BookOpen, Store } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';

interface AccountPageProps {
  onPageChange: (page: string) => void;
}

export function AccountPage({ onPageChange }: AccountPageProps) {
  const { user, logout, updateUser, refreshUser } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    memberSince: '',
    favoriteProducts: 0
  });

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) return;

      try {
        // Fetch orders count and total spent
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select('total')
          .eq('user_id', user.id);

        if (!ordersError && orders) {
          const totalOrders = orders.length;
          const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
          
          setStats(prev => ({
            ...prev,
            totalOrders,
            totalSpent
          }));
        }

        // Fetch user created date from users table
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('created_at')
          .eq('id', user.id)
          .single();

        if (!userError && userData?.created_at) {
          const createdDate = new Date(userData.created_at);
          const memberSince = createdDate.toLocaleDateString('en-US', { 
            month: 'long', 
            year: 'numeric' 
          });
          
          setStats(prev => ({
            ...prev,
            memberSince
          }));
        } else {
          // Fallback to current date if no created_at
          const memberSince = new Date().toLocaleDateString('en-US', { 
            month: 'long', 
            year: 'numeric' 
          });
          
          setStats(prev => ({
            ...prev,
            memberSince
          }));
        }
      } catch (error) {
        console.error('Error fetching user stats:', error);
      }
    };

    fetchUserStats();
  }, [user]);

  const handleBecomeBookSeller = async () => {
    if (user && !user.isBookSeller) {
      try {
        console.log('🔄 Starting publisher conversion...');
        console.log('Current user state:', { 
          id: user.id, 
          email: user.email, 
          isBookSeller: user.isBookSeller,
          isSeller: user.isSeller 
        });
        
        // Get current auth session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session) {
          console.error('❌ Session error:', sessionError);
          toast.error('Please log in again to continue.');
          return;
        }

        console.log('✅ Session verified, user ID:', session.user.id);

        // Update database - use the ID from session to ensure we're updating the right record
        const { data: updateData, error: updateError } = await supabase
          .from('users')
          .update({ is_book_seller: true })
          .eq('id', session.user.id) // Use session ID to ensure correct record
          .select()
          .single();

        if (updateError) {
          console.error('❌ Database update failed:', updateError);
          
          // Provide specific error messages
          if (updateError.code === '42501') {
            toast.error('Permission denied. Please contact support or run the database fix script.');
          } else if (updateError.message.includes('policy')) {
            toast.error('Database policy error. Please run PUBLISHER_FIX_COMPLETE.sql in Supabase.');
          } else {
            toast.error(`Update failed: ${updateError.message}`);
          }
          return;
        }

        console.log('✅ Database updated successfully:', updateData);
        
        // Immediately update local state
        updateUser({ 
          isBookSeller: true, 
          isSeller: true // Ensure isSeller is also true
        });
        
        toast.success('✅ Database updated! Refreshing your profile...');
        
        // Wait a moment for database to propagate
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Force refresh user data from database
        await refreshUser();
        
        console.log('✅ User state refreshed');
        
        // Wait a bit more to ensure state updates
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Verify the update worked by checking database directly
        const { data: verifyData, error: verifyError } = await supabase
          .from('users')
          .select('is_book_seller, is_product_seller')
          .eq('id', session.user.id)
          .single();
          
        if (!verifyError && verifyData) {
          console.log('✅ Database verification:', verifyData);
          
          if (verifyData.is_book_seller) {
            toast.success('🎉 You are now a Digital Products Publisher!');
            
            // Redirect to dashboard after confirmation
            setTimeout(() => {
              console.log('🔄 Redirecting to dashboard...');
              onPageChange('dashboard');
            }, 1000);
          } else {
            console.error('❌ Verification failed - is_book_seller is still false');
            toast.error('Update may not have saved. Please try again or contact support.');
          }
        } else {
          console.error('❌ Verification failed:', verifyError);
          // Still redirect even if verification fails
          toast.success('Publisher status updated! Redirecting...');
          setTimeout(() => onPageChange('dashboard'), 1000);
        }
        
      } catch (error: any) {
        console.error('❌ Unexpected error:', error);
        toast.error(`An error occurred: ${error.message || 'Please try again.'}`);
      }
    } else if (user?.isBookSeller) {
      toast.info('You are already a Digital Products Publisher!');
      onPageChange('dashboard');
    }
  };

  const menuItems = [
    {
      icon: Package,
      title: 'My Orders',
      subtitle: 'Track your orders and purchases',
      action: () => onPageChange('orders'),
      badge: stats.totalOrders > 0 ? `${stats.totalOrders} total` : null
    },
    {
      icon: CreditCard,
      title: 'Payment Methods',
      subtitle: 'Manage your payment options',
      action: () => onPageChange('payment-methods'),
      badge: null
    },
    {
      icon: MapPin,
      title: 'Shipping Addresses',
      subtitle: 'Manage delivery addresses',
      action: () => onPageChange('shipping-addresses'),
      badge: null
    },
    {
      icon: Bell,
      title: 'Notifications',
      subtitle: 'Configure your preferences',
      action: () => onPageChange('notifications'),
      badge: null
    },
    {
      icon: Settings,
      title: 'Account Settings',
      subtitle: 'Privacy and security settings',
      action: () => onPageChange('account-settings'),
      badge: null
    }
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      onPageChange('home');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout. Please try again.');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pb-20 md:pb-0">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in required</h2>
            <p className="text-gray-600 mb-6">Please sign in to view your account</p>
            <Button onClick={() => onPageChange('login')} className="bg-[#2d5016] hover:bg-[#1f3810]">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="container mx-auto px-4 py-6">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.profileImage} />
                <AvatarFallback className="bg-[#2d5016] text-white text-xl">
                  {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-[#2d5016]">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user.email?.split('@')[0] || 'User'}
                    </h1>
                    <p className="text-gray-600">{user.email}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      {(user.isSeller || user.isProductSeller) && (
                        <Badge className="bg-[#d2691e] text-white">
                          <Store className="h-3 w-3 mr-1" />
                          Marketplace Seller
                        </Badge>
                      )}
                      {user.isBookSeller && (
                        <Badge className="bg-blue-600 text-white">
                          <BookOpen className="h-3 w-3 mr-1" />
                          Digital Products Publisher
                        </Badge>
                      )}
                      <Badge variant="outline">Member since {stats.memberSince}</Badge>
                    </div>
                  </div>
                  <Button variant="outline" className="mt-4 sm:mt-0" onClick={() => onPageChange('edit-profile')}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-[#2d5016] mb-1">{stats.totalOrders}</div>
              <div className="text-sm text-gray-600">Total Orders</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-[#2d5016] mb-1">${stats.totalSpent.toFixed(0)}</div>
              <div className="text-sm text-gray-600">Total Spent</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-[#2d5016] mb-1">{stats.favoriteProducts}</div>
              <div className="text-sm text-gray-600">Favorites</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-[#2d5016] mb-1">4.9</div>
              <div className="text-sm text-gray-600">Rating</div>
            </CardContent>
          </Card>
        </div>

        {/* Menu Items */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Management</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index}>
                  <button
                    onClick={item.action}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-[#f5f3f0] rounded-lg flex items-center justify-center">
                        <Icon className="h-5 w-5 text-[#2d5016]" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-gray-600">{item.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {item.badge && (
                        <Badge variant="outline" className="text-xs">
                          {item.badge}
                        </Badge>
                      )}
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </div>
                  </button>
                  {index < menuItems.length - 1 && <Separator />}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Seller Dashboard Link */}
        {user.isSeller && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <button
                onClick={() => onPageChange('dashboard')}
                className="w-full flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#2d5016] rounded-lg flex items-center justify-center">
                    <Store className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Marketplace Seller Dashboard</p>
                    <p className="text-sm text-gray-600">Manage your products and orders</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
            </CardContent>
          </Card>
        )}

        {/* Digital Products Publisher Dashboard Link */}
        {user.isBookSeller && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <button
                onClick={() => {
                  console.log('🔗 Dashboard link clicked, navigating to dashboard');
                  console.log('📊 Current user state:', { 
                    isBookSeller: user.isBookSeller, 
                    isProductSeller: user.isProductSeller,
                    isSeller: user.isSeller 
                  });
                  onPageChange('dashboard');
                }}
                className="w-full flex items-center justify-between p-2 hover:bg-blue-50 rounded-lg transition-colors border-2 border-blue-100"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Digital Products Dashboard</p>
                    <p className="text-sm text-gray-600">Manage your digital products and sales</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
            </CardContent>
          </Card>
        )}

        {/* Become a Digital Products Publisher Button */}
        {!user.isBookSeller && (
          <Card className="mb-6 border-blue-200">
            <CardContent className="p-6">
              <div className="text-center mb-4">
                <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-lg mb-2">Start Selling Digital Products</h3>
                <p className="text-sm text-gray-600 mb-1">
                  Sell books, courses, services, and subscriptions
                </p>
                <p className="text-xs text-gray-500">
                  Low 3.5% + ₦200 commission per sale
                </p>
              </div>
              <Button
                onClick={handleBecomeBookSeller}
                className="w-full bg-blue-600 text-white hover:bg-blue-500"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Become a Digital Products Publisher
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Support and Legal */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Support & Legal</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {[
              { title: 'Help Center', subtitle: 'Get help and support', page: 'help' },
              { title: 'Terms of Service', subtitle: 'Read our terms and conditions', page: 'terms' },
              { title: 'Privacy Policy', subtitle: 'How we protect your data', page: 'privacy' },
              { title: 'Contact Us', subtitle: 'Get in touch with our team', page: 'contact' }
            ].map((item, index) => (
              <div key={index}>
                <button 
                  onClick={() => onPageChange(item.page)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="text-left">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-gray-600">{item.subtitle}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
                {index < 3 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Logout */}
        <Card>
          <CardContent className="p-4">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full text-red-600 border-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}