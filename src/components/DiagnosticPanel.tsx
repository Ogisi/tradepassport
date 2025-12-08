import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

export function DiagnosticPanel() {
  const [results, setResults] = useState<any>({});
  const [testing, setTesting] = useState(false);

  const runDiagnostics = async () => {
    setTesting(true);
    const newResults: any = {};

    // Test 1: Check auth token
    console.log('🔍 Test 1: Checking auth token...');
    const token = localStorage.getItem('authToken');
    newResults.authToken = {
      status: token ? 'pass' : 'fail',
      message: token ? `Token exists: ${token.substring(0, 20)}...` : 'No auth token found',
      token: token
    };

    // Test 2: Health check
    console.log('🔍 Test 2: Testing health endpoint...');
    try {
      const healthResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health');
      const healthData = await healthResponse.json();
      newResults.health = {
        status: healthResponse.ok ? 'pass' : 'fail',
        message: `Health check: ${healthResponse.status} ${healthResponse.statusText}`,
        data: healthData
      };
    } catch (error) {
      newResults.health = {
        status: 'fail',
        message: `Health check failed: ${error}`,
        error: error
      };
    }

    // Test 3: Admin API
    console.log('🔍 Test 3: Testing admin API...');
    try {
      const adminResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/admin/pending-products', {
        headers: {
          'Authorization': `Bearer ${token || 'mock-jwt-development-token'}`
        }
      });
      const adminData = await adminResponse.json();
      newResults.adminAPI = {
        status: adminResponse.ok ? 'pass' : 'fail',
        message: `Admin API: ${adminResponse.status} ${adminResponse.statusText}`,
        data: adminData
      };
    } catch (error) {
      newResults.adminAPI = {
        status: 'fail',
        message: `Admin API failed: ${error}`,
        error: error
      };
    }

    // Test 4: Products API
    console.log('🔍 Test 4: Testing products API...');
    try {
      const productsResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/products');
      const productsData = await productsResponse.json();
      newResults.productsAPI = {
        status: productsResponse.ok ? 'pass' : 'fail',
        message: `Products API: ${productsResponse.status} ${productsResponse.statusText}`,
        data: productsData
      };
    } catch (error) {
      newResults.productsAPI = {
        status: 'fail',
        message: `Products API failed: ${error}`,
        error: error
      };
    }

    // Test 5: Orders API
    console.log('🔍 Test 5: Testing orders API...');
    try {
      const ordersResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders', {
        headers: {
          'Authorization': `Bearer ${token || 'mock-jwt-development-token'}`
        }
      });
      const ordersData = await ordersResponse.json();
      newResults.ordersAPI = {
        status: ordersResponse.ok ? 'pass' : 'fail',
        message: `Orders API: ${ordersResponse.status} ${ordersResponse.statusText}`,
        data: ordersData
      };
    } catch (error) {
      newResults.ordersAPI = {
        status: 'fail',
        message: `Orders API failed: ${error}`,
        error: error
      };
    }

    // Test 6: Payment initialization test
    console.log('🔍 Test 6: Testing payment initialization...');
    try {
      const paymentResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || 'mock-jwt-development-token'}`
        },
        body: JSON.stringify({
          amount: 100,
          currency: 'USD',
          email: 'test@example.com',
          name: 'Test User',
          phone: '+1234567890',
          orderId: 'TEST-' + Date.now(),
          redirectUrl: 'https://example.com/callback',
          metadata: { test: true }
        })
      });
      const paymentData = await paymentResponse.json();
      newResults.paymentAPI = {
        status: paymentResponse.ok ? 'pass' : 'fail',
        message: `Payment API: ${paymentResponse.status} ${paymentResponse.statusText}`,
        data: paymentData,
        hasPaymentUrl: !!paymentData.paymentUrl,
        isMock: paymentData.isMock
      };
    } catch (error) {
      newResults.paymentAPI = {
        status: 'fail',
        message: `Payment API failed: ${error}`,
        error: error
      };
    }

    // Test 7: LocalStorage check
    console.log('🔍 Test 7: Checking localStorage...');
    const pendingProducts = localStorage.getItem('pending_products');
    const mockCart = localStorage.getItem('mockCart');
    newResults.localStorage = {
      status: 'pass',
      message: 'LocalStorage accessible',
      data: {
        pendingProducts: pendingProducts ? JSON.parse(pendingProducts).length : 0,
        mockCart: mockCart ? JSON.parse(mockCart).length : 0,
        authToken: !!token
      }
    };

    console.log('✅ All diagnostics complete:', newResults);
    setResults(newResults);
    setTesting(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>System Diagnostics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={runDiagnostics} 
            disabled={testing}
            className="w-full"
          >
            {testing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              'Run Full Diagnostic Test'
            )}
          </Button>

          {Object.keys(results).length > 0 && (
            <div className="space-y-3 mt-4">
              {Object.entries(results).map(([key, value]: [string, any]) => (
                <Card key={key} className="border-l-4" style={{
                  borderLeftColor: value.status === 'pass' ? '#10b981' : '#ef4444'
                }}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getStatusIcon(value.status)}
                          <h3 className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}</h3>
                          <Badge variant={value.status === 'pass' ? 'default' : 'destructive'}>
                            {value.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{value.message}</p>
                        {value.data && (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-blue-600">View Details</summary>
                            <pre className="mt-2 p-2 bg-gray-50 rounded overflow-auto max-h-40">
                              {JSON.stringify(value.data, null, 2)}
                            </pre>
                          </details>
                        )}
                        {value.error && (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-red-600">View Error</summary>
                            <pre className="mt-2 p-2 bg-red-50 rounded overflow-auto max-h-40">
                              {JSON.stringify(value.error, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-sm text-gray-500 mt-4">
            <p className="mb-2"><strong>How to use:</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Click "Run Full Diagnostic Test"</li>
              <li>Wait for all tests to complete</li>
              <li>Check which tests passed (green) or failed (red)</li>
              <li>Click "View Details" to see full responses</li>
              <li>Use this information to debug issues</li>
            </ol>
          </div>

          <div className="text-sm bg-blue-50 p-3 rounded">
            <p className="font-semibold mb-1">Quick Fixes:</p>
            <div className="space-y-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  localStorage.setItem('authToken', 'mock-jwt-development-token');
                  alert('✅ Auth token set to: mock-jwt-development-token');
                }}
              >
                Set Auth Token
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  const pending = localStorage.getItem('pending_products');
                  console.log('Pending products:', pending ? JSON.parse(pending) : 'none');
                  alert(`Pending products: ${pending ? JSON.parse(pending).length : 0}`);
                }}
              >
                Check Pending Products
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  if (confirm('This will clear all localStorage data. Continue?')) {
                    localStorage.clear();
                    alert('✅ localStorage cleared. Please refresh the page.');
                  }
                }}
              >
                Clear All Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
