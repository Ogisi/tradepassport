import React, { useState } from 'react';
import { Search, ShoppingCart, User, Menu, LogOut, ChevronDown, UserCircle, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useAuth } from '../lib/AuthContext';
import { useCart } from '../lib/CartContext';
import { SimpleLogo, SimpleLogoCompact } from './SimpleLogo';

interface HeaderProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function Header({ currentPage, onPageChange }: HeaderProps) {
  const { user, logout, isLoggedIn } = useAuth();
  const { getTotalItems } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      onPageChange('login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer"
            onClick={() => onPageChange('home')}
          >
            {/* Desktop Logo */}
            <div className="hidden sm:block">
              <SimpleLogo variant="horizontal" size="md" />
            </div>
            {/* Mobile Logo */}
            <div className="sm:hidden">
              <SimpleLogoCompact />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => onPageChange('home')}
              className={`hover:text-[#2d5016] transition-colors ${
                currentPage === 'home' ? 'text-[#2d5016]' : 'text-gray-600'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => onPageChange('products')}
              className={`hover:text-[#2d5016] transition-colors ${
                currentPage === 'products' ? 'text-[#2d5016]' : 'text-gray-600'
              }`}
            >
              Products
            </button>
            <button
              onClick={() => onPageChange('digital-products')}
              className={`hover:text-[#2d5016] transition-colors ${
                currentPage === 'digital-products' ? 'text-[#2d5016]' : 'text-gray-600'
              }`}
            >
              Digital Products
            </button>
            <button
              onClick={() => onPageChange('about')}
              className={`hover:text-[#2d5016] transition-colors ${
                currentPage === 'about' ? 'text-[#2d5016]' : 'text-gray-600'
              }`}
            >
              About
            </button>
            <button
              onClick={() => onPageChange('contact')}
              className={`hover:text-[#2d5016] transition-colors ${
                currentPage === 'contact' ? 'text-[#2d5016]' : 'text-gray-600'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search African products..."
                className="pl-10 w-full border-gray-200 focus:border-[#2d5016] focus:ring-[#2d5016]"
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <button
              onClick={() => onPageChange('cart')}
              className="relative p-2 text-gray-600 hover:text-[#2d5016] transition-colors"
            >
              <ShoppingCart className="h-6 w-6" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#d2691e] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getTotalItems()}
                </span>
              )}
            </button>

            {/* User Actions */}
            <div className="hidden md:flex items-center space-x-2">
              {isLoggedIn ? (
                <>
                  {user?.isSeller && (
                    <Button
                      onClick={() => onPageChange('dashboard')}
                      className="bg-[#2d5016] hover:bg-[#1f3810] text-white"
                    >
                      Dashboard
                    </Button>
                  )}
                  
                  {/* User Dropdown Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="text-gray-600 hover:text-[#2d5016]">
                        <UserCircle className="h-5 w-5 mr-2" />
                        {user?.firstName}
                        <ChevronDown className="h-4 w-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>
                        <div className="flex flex-col">
                          <span className="font-semibold">{user?.firstName} {user?.lastName}</span>
                          <span className="text-xs text-gray-500">{user?.email}</span>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onPageChange('account')}>
                        <User className="h-4 w-4 mr-2" />
                        Account Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onPageChange('orders')}>
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        My Orders
                      </DropdownMenuItem>
                      {user?.isSeller && (
                        <DropdownMenuItem onClick={() => onPageChange('dashboard')}>
                          <Settings className="h-4 w-4 mr-2" />
                          Seller Dashboard
                        </DropdownMenuItem>
                      )}
                      {user?.isAdmin && (
                        <DropdownMenuItem onClick={() => onPageChange('admin')}>
                          <Settings className="h-4 w-4 mr-2 text-purple-600" />
                          <span className="text-purple-600 font-semibold">Admin Panel</span>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={handleLogout}
                        className="text-red-600 focus:text-red-700 focus:bg-red-50"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => onPageChange('login')}
                    className="text-gray-600 hover:text-[#2d5016]"
                  >
                    Login
                  </Button>
                  <Button
                    onClick={() => onPageChange('sell')}
                    className="bg-[#2d5016] hover:bg-[#1f3810] text-white"
                  >
                    Start Selling
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-[#2d5016]"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  className="pl-10 w-full"
                />
              </div>
              <button
                onClick={() => {
                  onPageChange('home');
                  setIsMenuOpen(false);
                }}
                className="text-left py-2 text-gray-600 hover:text-[#2d5016]"
              >
                Home
              </button>
              <button
                onClick={() => {
                  onPageChange('products');
                  setIsMenuOpen(false);
                }}
                className="text-left py-2 text-gray-600 hover:text-[#2d5016]"
              >
                Products
              </button>
              <button
                onClick={() => {
                  onPageChange('digital-products');
                  setIsMenuOpen(false);
                }}
                className="text-left py-2 text-gray-600 hover:text-[#2d5016]"
              >
                Digital Products
              </button>
              <button
                onClick={() => {
                  onPageChange('about');
                  setIsMenuOpen(false);
                }}
                className="text-left py-2 text-gray-600 hover:text-[#2d5016]"
              >
                About
              </button>
              <button
                onClick={() => {
                  onPageChange('contact');
                  setIsMenuOpen(false);
                }}
                className="text-left py-2 text-gray-600 hover:text-[#2d5016]"
              >
                Contact
              </button>
              
              {/* Mobile User Actions */}
              <div className="border-t border-gray-200 pt-4 mt-2">
                {isLoggedIn ? (
                  <div className="space-y-2">
                    <div className="px-2 py-1 bg-green-50 rounded">
                      <span className="text-sm text-gray-700">
                        Logged in as <span className="font-semibold">{user?.firstName}</span>
                      </span>
                    </div>
                    {user?.isSeller && (
                      <Button
                        onClick={() => {
                          onPageChange('dashboard');
                          setIsMenuOpen(false);
                        }}
                        className="w-full bg-[#2d5016] hover:bg-[#1f3810] text-white"
                      >
                        Dashboard
                      </Button>
                    )}
                    <Button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      variant="outline"
                      className="w-full text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        onPageChange('login');
                        setIsMenuOpen(false);
                      }}
                      className="flex-1"
                    >
                      Login
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-[#2d5016] hover:bg-[#1f3810] flex-1"
                      onClick={() => {
                        onPageChange('sell');
                        setIsMenuOpen(false);
                      }}
                    >
                      Start Selling
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}