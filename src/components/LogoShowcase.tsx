import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Logo, LogoIcon, LogoHorizontal, LogoCompact } from './Logo';
import { FaviconPreview, FaviconInstructions } from './FaviconGenerator';

export function LogoShowcase() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#2d5016] mb-4">TradePassport Brand Identity</h1>
        <p className="text-xl text-gray-600">Our logo variations and brand elements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Full Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Full Logo</CardTitle>
            <p className="text-sm text-gray-600">Primary brand mark with emblem and text</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <Logo variant="full" size="lg" />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <Logo variant="full" size="md" />
            </div>
            <div className="flex justify-center p-8 bg-[#2d5016] border rounded-lg">
              <Logo variant="full" size="md" />
            </div>
          </CardContent>
        </Card>

        {/* Horizontal Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Horizontal Logo</CardTitle>
            <p className="text-sm text-gray-600">For headers and wide layouts</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <LogoHorizontal />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <Logo variant="horizontal" size="md" />
            </div>
            <div className="flex justify-center p-8 bg-[#2d5016] border rounded-lg">
              <Logo variant="horizontal" size="sm" />
            </div>
          </CardContent>
        </Card>

        {/* Icon Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Icon Logo</CardTitle>
            <p className="text-sm text-gray-600">For favicons, mobile apps, and compact spaces</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center items-center space-x-4 p-8 bg-white border rounded-lg">
              <LogoIcon size={64} />
              <LogoIcon size={48} />
              <LogoIcon size={32} />
              <LogoIcon size={24} />
              <LogoIcon size={16} />
            </div>
            <div className="flex justify-center items-center space-x-4 p-8 bg-gray-900 border rounded-lg">
              <LogoIcon size={64} />
              <LogoIcon size={48} />
              <LogoIcon size={32} />
            </div>
          </CardContent>
        </Card>

        {/* Compact Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Compact Logo</CardTitle>
            <p className="text-sm text-gray-600">For mobile headers and limited space</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <LogoCompact />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <Logo variant="compact" size="sm" />
            </div>
            <div className="flex justify-center p-8 bg-[#f5f3f0] border rounded-lg">
              <Logo variant="compact" size="md" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Colors</CardTitle>
          <p className="text-sm text-gray-600">Our African-inspired color palette</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="w-full h-20 bg-[#2d5016] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Earth Green</p>
              <p className="text-xs text-gray-600">#2d5016</p>
            </div>
            <div className="text-center">
              <div className="w-full h-20 bg-[#d2691e] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Burnt Orange</p>
              <p className="text-xs text-gray-600">#d2691e</p>
            </div>
            <div className="text-center">
              <div className="w-full h-20 bg-[#f5f3f0] border rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Warm Beige</p>
              <p className="text-xs text-gray-600">#f5f3f0</p>
            </div>
            <div className="text-center">
              <div className="w-full h-20 bg-[#8b4513] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Deep Brown</p>
              <p className="text-xs text-gray-600">#8b4513</p>
            </div>
            <div className="text-center">
              <div className="w-full h-20 bg-[#deb887] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Light Beige</p>
              <p className="text-xs text-gray-600">#deb887</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brand Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Design Philosophy</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Celebrates African heritage and craftsmanship</li>
                <li>• Represents global connectivity and trade</li>
                <li>• Embodies authenticity and trust</li>
                <li>• Passport concept symbolizes access and opportunity</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Usage Guidelines</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Use full logo for primary brand presence</li>
                <li>• Use horizontal for headers and navigation</li>
                <li>• Use icon for favicons and app icons</li>
                <li>• Use compact for mobile layouts</li>
                <li>• Maintain clear space around logo</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logo Elements Explanation */}
      <Card>
        <CardHeader>
          <CardTitle>Logo Elements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex justify-center">
              <Logo variant="full" size="xl" />
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-[#2d5016]">African Continent Silhouette</h4>
                <p className="text-sm text-gray-600">Represents our focus on African products and heritage</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#d2691e]">Circular Passport Design</h4>
                <p className="text-sm text-gray-600">Symbolizes global access and trade opportunities</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#8b4513]">Traditional Patterns</h4>
                <p className="text-sm text-gray-600">Reflects authentic African textile and craft traditions</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#2d5016]">Central Compass</h4>
                <p className="text-sm text-gray-600">Represents navigation, direction, and finding authentic products</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Favicon Implementation */}
      <Card>
        <CardHeader>
          <CardTitle>Favicon Implementation</CardTitle>
          <p className="text-sm text-gray-600">Ready-to-use favicon for your website</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <FaviconPreview />
          <FaviconInstructions />
        </CardContent>
      </Card>
    </div>
  );
}