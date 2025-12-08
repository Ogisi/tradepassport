// Currency conversion utilities

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  rate: number; // Exchange rate relative to USD
}

export const currencies: Currency[] = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rate: 1550 }, // 1 USD = 1550 NGN
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 }, // Base currency
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', rate: 15.5 }, // 1 USD = 15.5 GHS
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', rate: 18.5 }, // 1 USD = 18.5 ZAR
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79 }, // 1 USD = 0.79 GBP
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92 }, // 1 USD = 0.92 EUR
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', rate: 1.36 } // 1 USD = 1.36 CAD
];

export function convertPrice(usdPrice: number, toCurrency: string): number {
  const currency = currencies.find(c => c.code === toCurrency);
  if (!currency) return usdPrice;
  return usdPrice * currency.rate;
}

export function formatPrice(usdPrice: number, currencyCode: string): string {
  const currency = currencies.find(c => c.code === currencyCode);
  if (!currency) return `$${usdPrice.toFixed(2)}`;
  
  const convertedPrice = convertPrice(usdPrice, currencyCode);
  
  // Format with appropriate decimal places and thousands separator
  const formatted = convertedPrice.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
  
  return `${currency.symbol}${formatted}`;
}

export function getCurrency(code: string): Currency | undefined {
  return currencies.find(c => c.code === code);
}
