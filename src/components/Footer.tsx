import React from 'react';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Shield } from 'lucide-react';
import { SimpleLogo } from './SimpleLogo';
import { useAuth } from '../lib/AuthContext';

interface FooterProps {
  onPageChange?: (page: string) => void;
}

export function Footer({ onPageChange }: FooterProps) {
  const { user } = useAuth();
  
  return (
    <footer className="bg-[#2d5016] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="transform scale-90 origin-left">
              <SimpleLogo variant="horizontal" size="md" />
            </div>
            <p className="text-gray-300 leading-relaxed">
              Connecting Africa's finest products with global markets. Empowering local artisans and entrepreneurs.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer transition-colors" />
              <Twitter className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer transition-colors" />
              <Instagram className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-gray-300">
              <li><button onClick={() => onPageChange?.('about')} className="hover:text-white transition-colors text-left">About Us</button></li>
              <li><button onClick={() => onPageChange?.('how-it-works')} className="hover:text-white transition-colors text-left">How It Works</button></li>
              <li><button onClick={() => onPageChange?.('seller-guidelines')} className="hover:text-white transition-colors text-left">Seller Guidelines</button></li>
              <li><button onClick={() => onPageChange?.('shipping')} className="hover:text-white transition-colors text-left">Shipping Info</button></li>
              <li><button onClick={() => onPageChange?.('returns')} className="hover:text-white transition-colors text-left">Returns</button></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="font-semibold">Categories</h3>
            <ul className="space-y-2 text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">Fashion & Textiles</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Cash Crops</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Art & Crafts</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Food & Beverages</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Home & Decor</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Beauty & Wellness</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-semibold">Contact Us</h3>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>hello@tradepassport.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Lagos, Nigeria</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-green-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            © 2024 TradePassport. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-3 md:gap-6 mt-4 md:mt-0 text-sm text-gray-300 justify-center md:justify-end">
            <button onClick={() => onPageChange?.('privacy')} className="hover:text-white transition-colors">Privacy Policy</button>
            <button onClick={() => onPageChange?.('terms')} className="hover:text-white transition-colors">Terms of Service</button>
            <button onClick={() => onPageChange?.('cookies')} className="hover:text-white transition-colors">Cookie Policy</button>
            {user?.isAdmin && (
              <button 
                onClick={() => onPageChange?.('admin')} 
                className="hover:text-white transition-colors flex items-center space-x-1"
              >
                <Shield className="h-3 w-3" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}