import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Trash2, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';

interface PaymentMethodsPageProps {
  onPageChange: (page: string) => void;
}

interface PaymentMethod {
  id: string;
  card_type: string;
  last_four: string;
  expiry_month: string;
  expiry_year: string;
  cardholder_name: string;
  is_default: boolean;
}

export function PaymentMethodsPage({ onPageChange }: PaymentMethodsPageProps) {
  const { user } = useAuth();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    cardholder_name: '',
    card_number: '',
    expiry_month: '',
    expiry_year: '',
    cvv: '',
    is_default: false
  });

  useEffect(() => {
    loadPaymentMethods();
  }, [user]);

  const loadPaymentMethods = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error: any) {
      console.error('Error loading payment methods:', error);
      toast.error('Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const getCardType = (number: string): string => {
    const cleaned = number.replace(/\s/g, '');
    if (/^4/.test(cleaned)) return 'visa';
    if (/^5[1-5]/.test(cleaned)) return 'mastercard';
    if (/^3[47]/.test(cleaned)) return 'amex';
    return 'card';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cardType = getCardType(formData.card_number);
      const lastFour = formData.card_number.slice(-4);

      // If setting as default, unset other defaults first
      if (formData.is_default) {
        await supabase
          .from('payment_methods')
          .update({ is_default: false })
          .eq('user_id', user?.id);
      }

      // In production, you would tokenize the card with a payment processor
      // For now, we'll just store the last 4 digits and metadata
      const { error } = await supabase
        .from('payment_methods')
        .insert([{
          user_id: user?.id,
          card_type: cardType,
          last_four: lastFour,
          expiry_month: formData.expiry_month,
          expiry_year: formData.expiry_year,
          cardholder_name: formData.cardholder_name,
          is_default: formData.is_default
        }]);

      if (error) throw error;

      toast.success('Payment method added successfully!');
      await loadPaymentMethods();
      setShowDialog(false);
      resetForm();
    } catch (error: any) {
      console.error('Error saving payment method:', error);
      toast.error(error.message || 'Failed to save payment method');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this payment method?')) return;

    try {
      const { error } = await supabase
        .from('payment_methods')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Payment method removed successfully!');
      await loadPaymentMethods();
    } catch (error: any) {
      console.error('Error deleting payment method:', error);
      toast.error('Failed to remove payment method');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      // Unset all defaults
      await supabase
        .from('payment_methods')
        .update({ is_default: false })
        .eq('user_id', user?.id);

      // Set new default
      const { error } = await supabase
        .from('payment_methods')
        .update({ is_default: true })
        .eq('id', id);

      if (error) throw error;
      toast.success('Default payment method updated!');
      await loadPaymentMethods();
    } catch (error: any) {
      console.error('Error setting default:', error);
      toast.error('Failed to set default payment method');
    }
  };

  const resetForm = () => {
    setFormData({
      cardholder_name: '',
      card_number: '',
      expiry_month: '',
      expiry_year: '',
      cvv: '',
      is_default: false
    });
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange('account')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-[#2d5016]">Payment Methods</h1>
          </div>
          <Dialog open={showDialog} onOpenChange={(open) => {
            setShowDialog(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-[#2d5016] hover:bg-[#1f3810]">
                <Plus className="h-4 w-4 mr-2" />
                Add Card
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Payment Method</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cardholder_name">Cardholder Name</Label>
                  <Input
                    id="cardholder_name"
                    value={formData.cardholder_name}
                    onChange={(e) => setFormData({ ...formData, cardholder_name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="card_number">Card Number</Label>
                  <Input
                    id="card_number"
                    value={formData.card_number}
                    onChange={(e) => {
                      const formatted = formatCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16));
                      setFormData({ ...formData, card_number: formatted });
                    }}
                    placeholder="1234 5678 9012 3456"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry_month">Month</Label>
                    <Input
                      id="expiry_month"
                      value={formData.expiry_month}
                      onChange={(e) => setFormData({ ...formData, expiry_month: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                      placeholder="MM"
                      maxLength={2}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiry_year">Year</Label>
                    <Input
                      id="expiry_year"
                      value={formData.expiry_year}
                      onChange={(e) => setFormData({ ...formData, expiry_year: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="YYYY"
                      maxLength={4}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      type="password"
                      value={formData.cvv}
                      onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="123"
                      maxLength={4}
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_default"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                    className="rounded"
                  />
                  <Label htmlFor="is_default" className="cursor-pointer">Set as default payment method</Label>
                </div>
                <p className="text-xs text-gray-500">
                  🔒 Your payment information is encrypted and secure. We use industry-standard security measures.
                </p>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#2d5016] hover:bg-[#1f3810]" disabled={loading}>
                    {loading ? 'Saving...' : 'Add Card'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Payment Methods List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d5016] mx-auto"></div>
          </div>
        ) : paymentMethods.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No payment methods</h3>
              <p className="text-gray-600 mb-4">Add a payment method for faster checkout</p>
              <Button
                onClick={() => setShowDialog(true)}
                className="bg-[#2d5016] hover:bg-[#1f3810]"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Payment Method
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <Card key={method.id} className={method.is_default ? 'border-[#2d5016] border-2' : ''}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#2d5016] to-[#d2691e] rounded-lg flex items-center justify-center">
                        <CreditCard className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold capitalize">{method.card_type}</span>
                          <span className="text-gray-600">••••  {method.last_four}</span>
                          {method.is_default && (
                            <Badge className="bg-[#2d5016] text-white">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {method.cardholder_name} • Expires {method.expiry_month}/{method.expiry_year}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!method.is_default && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSetDefault(method.id)}
                        >
                          Set Default
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => handleDelete(method.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
