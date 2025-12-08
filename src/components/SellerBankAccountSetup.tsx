import React, { useState, useEffect } from 'react';
import { Building2, CheckCircle, AlertCircle, Loader2, Info, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner@2.0.3';

interface BankAccount {
  bank_name: string;
  account_number: string;
  account_holder_name: string;
  country: string;
  currency: string;
  swift_code?: string;
  sort_code?: string;
  routing_number?: string;
  verification_status: 'pending' | 'verified' | 'failed';
}

export function SellerBankAccountSetup() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bankAccount, setBankAccount] = useState<BankAccount | null>(null);
  const [formData, setFormData] = useState({
    bank_name: '',
    account_number: '',
    account_holder_name: '',
    country: '',
    currency: '',
    swift_code: '',
    sort_code: '',
    routing_number: '',
    iban: ''
  });

  const countries = [
    { code: 'NG', name: 'Nigeria', currency: 'NGN', requiresSwift: false, requiresSortCode: false },
    { code: 'GH', name: 'Ghana', currency: 'GHS', requiresSwift: false, requiresSortCode: false },
    { code: 'ZA', name: 'South Africa', currency: 'ZAR', requiresSwift: true, requiresSortCode: false },
    { code: 'KE', name: 'Kenya', currency: 'KES', requiresSwift: true, requiresSortCode: false },
    { code: 'GB', name: 'United Kingdom', currency: 'GBP', requiresSwift: true, requiresSortCode: true },
    { code: 'US', name: 'United States', currency: 'USD', requiresSwift: true, requiresSortCode: false },
    { code: 'CA', name: 'Canada', currency: 'CAD', requiresSwift: true, requiresSortCode: false },
  ];

  const selectedCountry = countries.find(c => c.code === formData.country);

  useEffect(() => {
    loadBankAccount();
  }, [user?.id]);

  const loadBankAccount = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('seller_bank_accounts')
        .select('*')
        .eq('seller_id', user.id)
        .single();

      if (data && !error) {
        setBankAccount(data);
        setFormData({
          bank_name: data.bank_name || '',
          account_number: data.account_number || '',
          account_holder_name: data.account_holder_name || '',
          country: data.country || '',
          currency: data.currency || '',
          swift_code: data.swift_code || '',
          sort_code: data.sort_code || '',
          routing_number: data.routing_number || '',
          iban: data.iban || ''
        });
      }
    } catch (error) {
      console.error('Error loading bank account:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setFormData(prev => ({
        ...prev,
        country: countryCode,
        currency: country.currency
      }));
    }
  };

  const handleSaveAccount = async () => {
    // Validate required fields
    if (!formData.bank_name || !formData.account_number || !formData.account_holder_name || !formData.country) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate conditional fields
    if (selectedCountry?.requiresSwift && !formData.swift_code) {
      toast.error('SWIFT code is required for this country');
      return;
    }

    if (selectedCountry?.requiresSortCode && !formData.sort_code) {
      toast.error('Sort code is required for this country');
      return;
    }

    setSaving(true);
    try {
      const accountData = {
        seller_id: user?.id,
        bank_name: formData.bank_name,
        account_number: formData.account_number,
        account_holder_name: formData.account_holder_name,
        country: formData.country,
        currency: formData.currency,
        swift_code: formData.swift_code || null,
        sort_code: formData.sort_code || null,
        routing_number: formData.routing_number || null,
        verification_status: 'pending',
        updated_at: new Date().toISOString()
      };

      if (formData.iban) {
        accountData.iban = formData.iban;
      }

      // Set verification_status to verified by default (no confirmation needed)
      accountData.verification_status = 'verified';

      if (bankAccount) {
        // Update existing account
        const { error } = await supabase
          .from('seller_bank_accounts')
          .update(accountData)
          .eq('seller_id', user?.id);

        if (error) throw error;
      } else {
        // Insert new account
        const { error } = await supabase
          .from('seller_bank_accounts')
          .insert(accountData);

        if (error) throw error;
      }

      toast.success('Bank account saved and verified successfully!');
      await loadBankAccount();
    } catch (error) {
      console.error('Error saving bank account:', error);
      toast.error('Failed to save bank account. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#d4a574]" />
          <p className="text-gray-600">Loading bank account details...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#d4a574]" />
                Receiving Account Setup
              </CardTitle>
              <CardDescription className="mt-1">
                Add your bank account details to receive payouts from your sales
              </CardDescription>
            </div>
            {bankAccount && (
              <Badge
                variant={
                  bankAccount.verification_status === 'verified'
                    ? 'default'
                    : bankAccount.verification_status === 'failed'
                    ? 'destructive'
                    : 'secondary'
                }
                className={
                  bankAccount.verification_status === 'verified'
                    ? 'bg-green-100 text-green-800'
                    : bankAccount.verification_status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }
              >
                {bankAccount.verification_status === 'verified' && <CheckCircle className="h-3 w-3 mr-1" />}
                {bankAccount.verification_status === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
                {bankAccount.verification_status === 'pending' && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                {bankAccount.verification_status === 'verified'
                  ? 'Verified'
                  : bankAccount.verification_status === 'failed'
                  ? 'Verification Failed'
                  : 'Awaiting Verification'}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-800">
              Your payouts will be sent to this account. Please ensure all details are accurate to avoid delays.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            <div>
              <Label htmlFor="country">Country *</Label>
              <Select value={formData.country} onValueChange={handleCountryChange}>
                <SelectTrigger id="country">
                  <SelectValue placeholder="Select your country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="currency">Currency *</Label>
              <Input
                id="currency"
                value={formData.currency}
                disabled
                className="bg-gray-50"
              />
            </div>

            <div>
              <Label htmlFor="bank_name">Bank Name *</Label>
              <Input
                id="bank_name"
                value={formData.bank_name}
                onChange={(e) => handleInputChange('bank_name', e.target.value)}
                placeholder="e.g., First Bank of Nigeria"
              />
            </div>

            <div>
              <Label htmlFor="account_holder_name">Account Holder Name *</Label>
              <Input
                id="account_holder_name"
                value={formData.account_holder_name}
                onChange={(e) => handleInputChange('account_holder_name', e.target.value)}
                placeholder="Full name as it appears on your bank account"
              />
            </div>

            <div>
              <Label htmlFor="account_number">Account Number *</Label>
              <Input
                id="account_number"
                value={formData.account_number}
                onChange={(e) => handleInputChange('account_number', e.target.value)}
                placeholder="Your bank account number"
              />
            </div>

            {selectedCountry?.requiresSwift && (
              <div>
                <Label htmlFor="swift_code">SWIFT/BIC Code *</Label>
                <Input
                  id="swift_code"
                  value={formData.swift_code}
                  onChange={(e) => handleInputChange('swift_code', e.target.value)}
                  placeholder="8 or 11 character SWIFT code"
                />
              </div>
            )}

            {selectedCountry?.requiresSortCode && (
              <div>
                <Label htmlFor="sort_code">Sort Code *</Label>
                <Input
                  id="sort_code"
                  value={formData.sort_code}
                  onChange={(e) => handleInputChange('sort_code', e.target.value)}
                  placeholder="XX-XX-XX"
                />
              </div>
            )}

            {formData.country === 'US' && (
              <div>
                <Label htmlFor="routing_number">Routing Number (Optional)</Label>
                <Input
                  id="routing_number"
                  value={formData.routing_number}
                  onChange={(e) => handleInputChange('routing_number', e.target.value)}
                  placeholder="9-digit routing number"
                />
              </div>
            )}

            {formData.country === 'GB' && (
              <div>
                <Label htmlFor="iban">IBAN (Optional)</Label>
                <Input
                  id="iban"
                  value={formData.iban}
                  onChange={(e) => handleInputChange('iban', e.target.value)}
                  placeholder="International Bank Account Number"
                />
              </div>
            )}
          </div>

          <Button
            onClick={handleSaveAccount}
            disabled={saving}
            className="w-full bg-[#d4a574] hover:bg-[#b8935f] text-white"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Save & Verify Account
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Payout Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-[#d4a574]" />
            Payout Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Payout Frequency</span>
              <span className="font-medium">Bi-weekly (Every 2 weeks)</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Minimum Payout</span>
              <span className="font-medium">$50 USD equivalent</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Processing Time</span>
              <span className="font-medium">3-5 business days</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Next Payout Date</span>
              <span className="font-medium text-[#2d5016]">
                {new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}