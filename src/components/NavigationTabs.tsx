import React from 'react';
import { Home, Search, ShoppingCart, Package, User } from 'lucide-react';
import { Badge } from './ui/badge';
import { useCart } from '../lib/CartContext';

interface NavigationTabsProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function NavigationTabs({ currentPage, onPageChange }: NavigationTabsProps) {
  const { getTotalItems } = useCart();
  const cartItemCount = getTotalItems();

  const tabs = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      badge: null
    },
    {
      id: 'products',
      label: 'Shop',
      icon: Search,
      badge: null
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingCart,
      badge: cartItemCount > 0 ? cartItemCount : null
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: Package,
      badge: null
    },
    {
      id: 'account',
      label: 'Account',
      icon: User,
      badge: null
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden safe-area-inset-bottom">
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const isActive = currentPage === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => onPageChange(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 relative transition-colors ${
                isActive
                  ? 'text-[#2d5016] bg-[#f5f3f0]'
                  : 'text-gray-500 hover:text-[#2d5016] hover:bg-gray-50'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {tab.badge && (
                  <Badge 
                    className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-xs bg-[#d2691e] text-white"
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs mt-1 leading-none">{tab.label}</span>
              {isActive && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-[#2d5016] rounded-full"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}