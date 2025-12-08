# Quick Fix Panel Access Guide

## How to Access the Quick Fix Panel

You can now access the Quick Fix Panel in three ways:

### Method 1: URL Parameter (Direct Access)
Add `?page=quick-fix` to your application URL:
```
http://your-app-url/?page=quick-fix
```

### Method 2: From Browser Console
Run this command in your browser's developer console:
```javascript
window.location.href = '?page=quick-fix';
```

### Method 3: Programmatic Navigation
If you want to add a link in your app, use:
```tsx
<Button onClick={() => onPageChange('quick-fix')}>
  Quick Fix Panel
</Button>
```

## What the Quick Fix Panel Does

The Quick Fix Panel helps you diagnose and fix common issues:

✅ **Backend Server Status** - Checks if Supabase Edge Functions are responding
✅ **Auth Token Status** - Verifies authentication token presence
✅ **Shopping Cart Status** - Checks cart data
✅ **Quick Actions** - One-click fixes for common issues
✅ **Manual Tests** - Direct links to test endpoints

## Currency Conversion Fixes Applied

### Fixed Issues:
1. ✅ **Item Prices** - Now show converted prices with correct currency symbol
2. ✅ **Subtotal** - Displays converted amount with correct symbol (₦, $, ₵, etc.)
3. ✅ **Shipping Fee** - Shows converted shipping cost with correct symbol
4. ✅ **Tax (7.5%)** - Displays converted tax with correct symbol
5. ✅ **Total** - Shows final converted total with correct symbol
6. ✅ **Place Order Button** - Displays correct total amount with currency symbol

### Currency Conversion Logic:
- All prices start in USD (base currency)
- Selected currency conversion rate is applied to:
  - Each item price × quantity
  - Subtotal (sum of all items)
  - Shipping fee
  - Tax (7.5% of subtotal)
  - Final total
- Currency symbol is dynamically shown based on selected currency

### Supported Currencies:
- 🇳🇬 NGN (₦) - Nigerian Naira - 1 USD = ₦1,550
- 🇺🇸 USD ($) - US Dollar - Base currency
- 🇬🇭 GHS (₵) - Ghanaian Cedi - 1 USD = ₵15.5
- 🇿🇦 ZAR (R) - South African Rand - 1 USD = R18.5
- 🇬🇧 GBP (£) - British Pound - 1 USD = £0.79
- 🇪🇺 EUR (€) - Euro - 1 USD = €0.92
- 🇨🇦 CAD (C$) - Canadian Dollar - 1 USD = C$1.36

## Testing the Fixes

### Test Currency Conversion:
1. Add items to cart
2. Go to checkout
3. Select different currencies from the "Payment Currency" dropdown
4. Verify all prices update correctly:
   - Order Summary shows converted item prices
   - Subtotal shows converted total
   - Shipping shows converted fee
   - Tax shows converted amount
   - Total shows correct sum
   - "Place Order" button shows correct total

### Test Quick Fix Panel:
1. Navigate to `?page=quick-fix`
2. Check all status indicators
3. Use "Refresh Status" to update
4. Test "Test Backend" button
5. Try "Set Mock Token" if auth is missing
6. Use manual test links

## URL Parameter System

The app now supports URL-based navigation:
- `?page=home` - Homepage
- `?page=products` - Product listing
- `?page=cart` - Shopping cart
- `?page=checkout` - Checkout page
- `?page=quick-fix` - Quick Fix Panel
- `?page=diagnostics` - Diagnostic Panel
- `?page=test-order` - Order Test Suite
- `?page=admin` - Admin Panel
- And many more...

URLs are automatically updated when you navigate within the app, and you can bookmark or share specific pages.

## Troubleshooting

If you still see issues:

1. **Clear Browser Cache**: Hard refresh with Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
2. **Check Console**: Open browser DevTools and check for any errors
3. **Use Quick Fix Panel**: Access via `?page=quick-fix` to run diagnostics
4. **Verify Backend**: The Quick Fix Panel will test your Supabase connection

## Notes

- Currency rates are hardcoded for testing purposes
- In production, you should fetch real-time exchange rates from an API
- The Quick Fix Panel is a development/debugging tool
- All converted amounts are rounded to 2 decimal places
