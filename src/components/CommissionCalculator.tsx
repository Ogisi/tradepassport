import React, { useState, useEffect } from 'react';
import { Calculator, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';

interface CommissionCalculatorProps {
  isBook?: boolean;
}

export function CommissionCalculator({ isBook = true }: CommissionCalculatorProps) {
  const [amount, setAmount] = useState<number>(20);
  const [currency, setCurrency] = useState('USD');
  const [commission, setCommission] = useState<any>(null);

  const currencies = [
    { code: 'USD', rate: 1550, symbol: '$' },
    { code: 'NGN', rate: 1, symbol: '₦' },
    { code: 'GBP', rate: 1950, symbol: '£' },
    { code: 'EUR', rate: 1700, symbol: '€' },
    { code: 'CAD', rate: 1150, symbol: 'C$' },
    { code: 'GHS', rate: 130, symbol: '₵' },
    { code: 'ZAR', rate: 85, symbol: 'R' },
    { code: 'KES', rate: 12, symbol: 'KSh' }
  ];

  useEffect(() => {
    calculateCommission();
  }, [amount, currency, isBook]);

  const calculateCommission = () => {
    if (!amount || amount <= 0) return;

    const currencyInfo = currencies.find(c => c.code === currency);
    const symbol = currencyInfo?.symbol || '$';
    const rate = currencyInfo?.rate || 1550;

    if (isBook) {
      // Books: 3.5% + ₦200 equivalent
      const percentageCommission = amount * 0.035;
      const fixedCommissionInNaira = 200;
      const fixedCommission = fixedCommissionInNaira / rate;
      const totalCommission = percentageCommission + fixedCommission;
      const sellerEarnings = amount - totalCommission;

      setCommission({
        symbol,
        amount,
        percentageCommission,
        fixedCommission,
        totalCommission,
        sellerEarnings,
        commissionPercentageDisplay: '3.5%',
        fixedCommissionDisplay: `₦200 (${symbol}${fixedCommission.toFixed(2)})`
      });
    } else {
      // Regular products: 10%
      const totalCommission = amount * 0.10;
      const sellerEarnings = amount - totalCommission;

      setCommission({
        symbol,
        amount,
        percentageCommission: totalCommission,
        fixedCommission: 0,
        totalCommission,
        sellerEarnings,
        commissionPercentageDisplay: '10%',
        fixedCommissionDisplay: 'N/A'
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="h-5 w-5 text-[#2d5016]" />
          <span>Commission Calculator</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="calc-amount">Sale Price</Label>
            <Input
              id="calc-amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="rounded-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="calc-currency">Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map(curr => (
                  <SelectItem key={curr.code} value={curr.code}>
                    {curr.code} ({curr.symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {commission && (
          <div className="space-y-3 pt-3 border-t">
            <div className="bg-gray-50 rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Sale Price:</span>
                <span className="font-medium">{commission.symbol}{commission.amount.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Percentage Commission ({commission.commissionPercentageDisplay}):
                </span>
                <span className="font-medium text-red-600">
                  -{commission.symbol}{commission.percentageCommission.toFixed(2)}
                </span>
              </div>
              
              {isBook && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Fixed Fee ({commission.fixedCommissionDisplay}):
                  </span>
                  <span className="font-medium text-red-600">
                    -{commission.symbol}{commission.fixedCommission.toFixed(2)}
                  </span>
                </div>
              )}
              
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Commission:</span>
                  <span className="font-semibold text-red-600">
                    -{commission.symbol}{commission.totalCommission.toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-300">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#2d5016]">Your Earnings:</span>
                  <span className="font-bold text-[#2d5016] text-lg">
                    {commission.symbol}{commission.sellerEarnings.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-800">
                  {isBook 
                    ? 'Book sales: 3.5% commission + ₦200 flat fee (converted to your currency). Earnings are held until delivery confirmation.'
                    : 'Marketplace products: 10% commission per sale. Earnings are held until delivery confirmation.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
