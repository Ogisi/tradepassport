import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { SimpleLogo, SimpleLogoIcon, SimpleLogoHorizontal, SimpleLogoCompact } from './SimpleLogo';
import { SimpleFaviconPreview, SimpleFaviconInstructions } from './SimpleFavicon';

export function SimpleLogoShowcase() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#2d5016] mb-4">TradePassport - Simple Logo</h1>
        <p className="text-xl text-gray-600">Clean, minimalist design focusing on passport + trade</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Full Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Full Logo</CardTitle>
            <p className="text-sm text-gray-600">Primary logo with passport book and trade arrows</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <SimpleLogo variant="full" size="lg" />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <SimpleLogo variant="full" size="md" />
            </div>
            <div className="flex justify-center p-8 bg-[#f5f3f0] border rounded-lg">
              <SimpleLogo variant="full" size="sm" />
            </div>
          </CardContent>
        </Card>

        {/* Horizontal Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Horizontal Logo</CardTitle>
            <p className="text-sm text-gray-600">Perfect for headers and navigation</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <SimpleLogoHorizontal />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <SimpleLogo variant="horizontal" size="md" />
            </div>
            <div className="flex justify-center p-8 bg-[#2d5016] border rounded-lg">
              <SimpleLogo variant="horizontal" size="sm" />
            </div>
          </CardContent>
        </Card>

        {/* Icon Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Icon Logo</CardTitle>
            <p className="text-sm text-gray-600">Simple passport with trade arrows for favicons and apps</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center items-center space-x-4 p-8 bg-white border rounded-lg">
              <SimpleLogoIcon size={64} />
              <SimpleLogoIcon size={48} />
              <SimpleLogoIcon size={32} />
              <SimpleLogoIcon size={24} />
              <SimpleLogoIcon size={16} />
            </div>
            <div className="flex justify-center items-center space-x-4 p-8 bg-gray-900 border rounded-lg">
              <SimpleLogoIcon size={64} />
              <SimpleLogoIcon size={48} />
              <SimpleLogoIcon size={32} />
            </div>
          </CardContent>
        </Card>

        {/* Compact Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Compact Logo</CardTitle>
            <p className="text-sm text-gray-600">Space-efficient version for mobile</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center p-8 bg-white border rounded-lg">
              <SimpleLogoCompact />
            </div>
            <div className="flex justify-center p-8 bg-gray-100 border rounded-lg">
              <SimpleLogo variant="compact" size="sm" />
            </div>
            <div className="flex justify-center p-8 bg-[#f5f3f0] border rounded-lg">
              <SimpleLogo variant="compact" size="md" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Design Concept */}
      <Card>
        <CardHeader>
          <CardTitle>Design Concept</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex justify-center">
              <SimpleLogo variant="full" size="xl" />
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-[#2d5016]">🛂 Passport Book</h4>
                <p className="text-sm text-gray-600">Clean rectangular design representing official travel document and global access</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#d2691e]">↔️ Trade Arrows</h4>
                <p className="text-sm text-gray-600">Simple exchange symbols showing bilateral trade and commerce</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#8b4513]">📄 Document Lines</h4>
                <p className="text-sm text-gray-600">Subtle lines representing passport pages and official documentation</p>
              </div>
              <div>
                <h4 className="font-semibold text-[#2d5016]">🌐 Connection Dots</h4>
                <p className="text-sm text-gray-600">Small elements suggesting global network and marketplace connectivity</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Simplified Color Palette</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-full h-16 bg-[#2d5016] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Primary Green</p>
              <p className="text-xs text-gray-600">#2d5016</p>
            </div>
            <div className="text-center">
              <div className="w-full h-16 bg-[#d2691e] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Trade Orange</p>
              <p className="text-xs text-gray-600">#d2691e</p>
            </div>
            <div className="text-center">
              <div className="w-full h-16 bg-[#f5f3f0] border rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Light Background</p>
              <p className="text-xs text-gray-600">#f5f3f0</p>
            </div>
            <div className="text-center">
              <div className="w-full h-16 bg-[#8b4513] rounded-lg mb-2"></div>
              <p className="text-sm font-medium">Supporting Brown</p>
              <p className="text-xs text-gray-600">#8b4513</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Simple Favicon */}
      <Card>
        <CardHeader>
          <CardTitle>Simple Favicon</CardTitle>
          <p className="text-sm text-gray-600">Optimized for small sizes and browser tabs</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <SimpleFaviconPreview />
          <SimpleFaviconInstructions />
        </CardContent>
      </Card>

      {/* Usage Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Simple Logo Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">✅ Do</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Use horizontal version for headers</li>
                <li>• Use icon version for favicons</li>
                <li>• Maintain clear space around logo</li>
                <li>• Keep colors consistent</li>
                <li>• Scale proportionally</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">❌ Don't</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Change the proportions</li>
                <li>• Use different colors</li>
                <li>• Add effects or shadows</li>
                <li>• Stretch or skew the logo</li>
                <li>• Place on busy backgrounds</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}