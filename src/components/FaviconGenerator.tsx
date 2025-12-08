import React from 'react';

// Favicon SVG for HTML head
export function generateFaviconSVG(): string {
  const svgContent = '<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="16" cy="16" r="15" fill="#2d5016" stroke="#d2691e" stroke-width="1"/>' +
    '<path d="M16 6c-1.5 0-3 0.8-3.5 2.5-1 0-2 0.8-2 2.5 0 0.8-0.8 1.5-1.5 2.5-0.8 0.8-0.8 2.5 0 3 0.8 0.8 2 0.8 2.5 1.5 0.8 0.8 0.8 2 1.5 2.5 0.8 0.8 2 0.8 2.5 0 0.8-0.8 1.5-0.8 2 0 0.8 0.8 1.5 0 2-0.8 0.8-0.8 1.5-1.5 2-0.8 0.8 0.8 1.5 1.5 2 0.8 0.8-0.8 0.8-2 0-2.5-0.8-0.8-0.8-1.5 0-2 0.8-0.8 1.5-1.5 1.5-2.5 0-1.5-0.8-2-1.5-2.5-0.8-0.8-1.5-1.5-2-2-0.8-0.8-1.5-0.8-2-1.5-0.8-0.8-1.5-0.8-2-0.8z" fill="#d2691e"/>' +
    '<circle cx="16" cy="16" r="2" fill="#f5f3f0"/>' +
    '<circle cx="16" cy="16" r="0.8" fill="#2d5016"/>' +
    '</svg>';
  
  return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
}

// Component to show favicon preview
export function FaviconPreview() {
  const faviconDataURL = generateFaviconSVG();
  
  return (
    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
      <img 
        src={faviconDataURL} 
        alt="TradePassport Favicon" 
        className="w-8 h-8"
      />
      <div>
        <p className="text-sm font-medium">TradePassport Favicon</p>
        <p className="text-xs text-gray-600">32x32px SVG format</p>
      </div>
    </div>
  );
}

// Instructions for implementing the favicon
export function FaviconInstructions() {
  const faviconSVG = generateFaviconSVG();
  
  return (
    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h4 className="font-semibold text-blue-900">How to Add Favicon to Your Site</h4>
      
      <div className="space-y-2 text-sm">
        <p className="text-blue-800">Add this to your HTML head section:</p>
        <code className="block bg-white p-2 rounded border text-xs break-all">
          <link rel="icon" type="image/svg+xml" href="{faviconDataURL}" />
        </code>
      </div>
      
      <div className="space-y-2 text-sm">
        <p className="text-blue-800">Copy the data URL:</p>
        <textarea 
          className="w-full h-20 text-xs bg-white p-2 rounded border resize-none"
          value={faviconSVG}
          readOnly
        />
      </div>
      
      <div className="text-xs text-blue-700">
        <p>💡 For production use:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Save the SVG as a .svg file in your public folder</li>
          <li>Reference it with: <link rel="icon" href="/favicon.svg" /></li>
          <li>Also create .ico and .png versions for broader compatibility</li>
        </ul>
      </div>
    </div>
  );
}