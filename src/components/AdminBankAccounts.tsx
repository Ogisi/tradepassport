import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Building2, RefreshCw, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { adminAPI } from '../lib/api';
import { Alert, AlertDescription } from './ui/alert';
import { Info } from 'lucide-react';

export function AdminBankAccounts() {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [debugInfo, setDebugInfo] = useState<string>('');

  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    setLoading(true);
    setDebugInfo('');
    try {
      console.log('🏦 Loading all seller bank accounts...');
      const result = await adminAPI.getAllBankAccounts();
      console.log('✅ Loaded bank accounts:', result.accounts);
      setAccounts(result.accounts || []);
      setDebugInfo(`Loaded ${result.accounts?.length || 0} bank accounts from database`);
    } catch (error) {
      console.error('❌ Failed to load bank accounts:', error);
      setAccounts([]);
      setDebugInfo(`Error: ${error instanceof Error ? error.message : 'Failed to load bank accounts'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Building2 className="h-5 w-5 text-[#d4a574]" />
            <span>Seller Bank Accounts</span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={loadBankAccounts}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#2d5016]" />
          </div>
        ) : accounts.length === 0 ? (
          <div className="space-y-4">
            <div className="text-center py-12 text-gray-500">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="font-semibold">No bank accounts found</p>
              <p className="text-sm mt-2">Sellers haven't added their bank details yet</p>
            </div>
            
            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-800">
                <p className="font-semibold mb-2">How to add bank accounts:</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li>Log in as a seller (user must have seller role)</li>
                  <li>Go to Seller Dashboard → Settings tab</li>
                  <li>Find "Bank Account for Payouts" section</li>
                  <li>Fill in all bank details and click "Save Bank Account"</li>
                  <li>Account will appear here immediately after saving</li>
                </ol>
              </AlertDescription>
            </Alert>
            
            {debugInfo && (
              <div className="p-3 bg-gray-100 rounded text-xs text-gray-700">
                <strong>Debug:</strong> {debugInfo}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((account) => (
              <Card key={account.id} className="border-l-4 border-l-[#d4a574]">
                <CardContent className="pt-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Seller Info */}
                    <div>
                      <h4 className="font-semibold mb-2">Seller Information</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">
                            {account.seller ? `${account.seller.first_name || ''} ${account.seller.last_name || ''}`.trim() : 'Unknown'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Email:</span>
                          <span className="font-medium">{account.seller?.email || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Seller ID:</span>
                          <span className="font-mono text-xs">{account.seller_id}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bank Details */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center justify-between">
                        Bank Details
                        <Badge
                          className={
                            account.verification_status === 'verified'
                              ? 'bg-green-100 text-green-800'
                              : account.verification_status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {account.verification_status === 'verified' && <CheckCircle className="h-3 w-3 mr-1" />}
                          {account.verification_status === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
                          {account.verification_status || 'pending'}
                        </Badge>
                      </h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Bank:</span>
                          <span className="font-medium">{account.bank_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Account Holder:</span>
                          <span className="font-medium">{account.account_holder_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Account Number:</span>
                          <span className="font-mono">{account.account_number || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Country:</span>
                          <span className="font-medium">{account.country || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Currency:</span>
                          <span className="font-medium">{account.currency || 'N/A'}</span>
                        </div>
                        {account.swift_code && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">SWIFT Code:</span>
                            <span className="font-mono text-xs">{account.swift_code}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t flex justify-between items-center text-xs text-gray-500">
                    <span>Created: {new Date(account.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(account.updated_at).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
      {debugInfo && accounts.length > 0 && (
        <CardContent className="text-sm text-gray-500 pt-0">
          {debugInfo}
        </CardContent>
      )}
    </Card>
  );
}