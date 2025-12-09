import React, { useState } from 'react';
import { Store, BookOpen, ShoppingBag, User } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAuth } from '../lib/AuthContext';
import { SellerDashboard } from './SellerDashboard_NEW';
import { BookSellerDashboard } from './BookSellerDashboard';
import { AccountPage } from './AccountPage';

interface UnifiedDashboardProps {
  onPageChange: (page: string) => void;
}

export function UnifiedDashboard({ onPageChange }: UnifiedDashboardProps) {
  const { user, hasMultipleRoles } = useAuth();
  
  // Debug logging
  React.useEffect(() => {
    console.log('🎯 UnifiedDashboard - User state:', {
      user: user,
      isProductSeller: user?.isProductSeller,
      isBookSeller: user?.isBookSeller,
      isSeller: user?.isSeller,
      hasMultipleRoles: hasMultipleRoles
    });
  }, [user, hasMultipleRoles]);
  
  const [activeTab, setActiveTab] = useState<string>('account');
  
  // Update active tab when user status changes
  React.useEffect(() => {
    if (user?.isProductSeller || user?.isSeller) {
      setActiveTab('marketplace');
    } else if (user?.isBookSeller) {
      setActiveTab('digital-products');
    } else {
      setActiveTab('account');
    }
  }, [user?.isProductSeller, user?.isSeller, user?.isBookSeller]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-600 mb-4">Please log in to access your dashboard</p>
            <Button onClick={() => onPageChange('login')} className="bg-[#2d5016] hover:bg-[#1f3810]">
              Log In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If user has only one role, show that dashboard directly
  const isProductSeller = user.isProductSeller || user.isSeller;
  const isBookSeller = user.isBookSeller;
  
  console.log('🎯 Dashboard routing:', { isProductSeller, isBookSeller, hasMultipleRoles });

  if (!hasMultipleRoles) {
    if (isProductSeller && !isBookSeller) {
      console.log('📦 Routing to: Marketplace Seller Dashboard (product seller only)');
      return <SellerDashboard onPageChange={onPageChange} />;
    }
    if (isBookSeller && !isProductSeller) {
      console.log('📚 Routing to: Digital Products Dashboard (publisher only)');
      return <BookSellerDashboard onPageChange={onPageChange} />;
    }
    // If user has both roles but hasMultipleRoles is false, show tabbed interface
    if (isBookSeller || isProductSeller) {
      console.log('🔄 User has seller roles, showing tabbed interface');
      // Fall through to tabbed interface below
    } else {
      // Regular buyer - show account page
      console.log('👤 Routing to: Account Page (regular user)');
      return <AccountPage onPageChange={onPageChange} />;
    }
  }

  // User has multiple roles - show tabbed interface
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white rounded-lg p-6 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-200">
            Manage all your TradePassport activities from one place
          </p>
        </div>

        {/* Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full mb-6" style={{ gridTemplateColumns: `repeat(${[isProductSeller, isBookSeller, true].filter(Boolean).length}, 1fr)` }}>
            {isProductSeller && (
              <TabsTrigger value="marketplace" className="flex items-center space-x-2">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">Marketplace</span>
                <span className="sm:hidden">Market</span>
              </TabsTrigger>
            )}
            {isBookSeller && (
              <TabsTrigger value="digital-products" className="flex items-center space-x-2">
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Digital Products</span>
                <span className="sm:hidden">Digital</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="account" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Account</span>
              <span className="sm:hidden">Profile</span>
            </TabsTrigger>
          </TabsList>

          {/* Marketplace Seller Dashboard */}
          {isProductSeller && (
            <TabsContent value="marketplace" className="mt-0">
              <SellerDashboard onPageChange={onPageChange} />
            </TabsContent>
          )}

          {/* Digital Products Seller Dashboard */}
          {isBookSeller && (
            <TabsContent value="digital-products" className="mt-0">
              <BookSellerDashboard onPageChange={onPageChange} />
            </TabsContent>
          )}

          {/* Account/Buyer Dashboard */}
          <TabsContent value="account" className="mt-0">
            <AccountPage onPageChange={onPageChange} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}