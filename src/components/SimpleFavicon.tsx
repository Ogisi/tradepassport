import React from 'react';

// Simple favicon SVG for HTML head
export function generateSimpleFaviconSVG(): string {
  const svgContent = '<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="4" y="6" width="24" height="20" rx="2" fill="#2d5016" stroke="#d2691e" stroke-width="1.5"/>' +
    '<rect x="6" y="8" width="20" height="1" fill="#f5f3f0" opacity="0.8"/>' +
    '<rect x="6" y="11" width="20" height="1" fill="#f5f3f0" opacity="0.6"/>' +
    '<rect x="6" y="14" width="20" height="1" fill="#f5f3f0" opacity="0.4"/>' +
    '<path d="M12 18 L16 21 L16 19 L20 19" stroke="#d2691e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M20 22 L16 19 L16 21 L12 21" stroke="#d2691e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  
  return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
}

// Component to show favicon preview
export function SimpleFaviconPreview() {
  const faviconDataURL = generateSimpleFaviconSVG();
  
  return (
    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
      <img 
        src={faviconDataURL} 
        alt="TradePassport Simple Favicon" 
        className="w-8 h-8"
      />
      <div>
        <p className="text-sm font-medium">TradePassport Favicon</p>
        <p className="text-xs text-gray-600">Simple passport + trade design</p>
      </div>
    </div>
  );
}

// Instructions for implementing the favicon
export function SimpleFaviconInstructions() {
  const faviconSVG = generateSimpleFaviconSVG();
  
  return (
    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h4 className="font-semibold text-blue-900">Simple Favicon Implementation</h4>
      
      <div className="space-y-2 text-sm">
        <p className="text-blue-800">Add to your HTML head:</p>
        <code className="block bg-white p-2 rounded border text-xs break-all">
          <link rel="icon" type="image/svg+xml" href="[favicon-data-url]" />
        </code>
      </div>
      
      <div className="space-y-2 text-sm">
        <p className="text-blue-800">Favicon Data URL:</p>
        <textarea 
          className="w-full h-16 text-xs bg-white p-2 rounded border resize-none"
          value={faviconSVG}
          readOnly
        />
      </div>
      
      <div className="text-xs text-blue-700">
        <p>✨ Clean, simple design that works well at small sizes</p>
      </div>
    </div>
  );
}