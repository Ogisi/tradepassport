import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, XCircle, Loader2, Package, CreditCard } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function PaymentShippingTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runTests = async () => {
    setTesting(true);
    setResults(null);

    const testResults: any = {
      payment: { status: 'pending', message: '', data: null },
      shipping: { status: 'pending', message: '', data: null }
    };

    try {
      // Test 1: Payment Initialization
      console.log('🧪 Testing Payment API...');
      try {
        const paymentResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken') || 'mock-jwt-development-token'}`
          },
          body: JSON.stringify({
            orderId: `TEST-${Date.now()}`,
            amount: 100,
            currency: 'USD',
            email: 'test@example.com',
            name: 'Test User',
            phone: '+234 800 123 4567',
            redirectUrl: `${window.location.origin}?page=order-confirmation&orderId=TEST`,
            metadata: {
              test: true,
              timestamp: new Date().toISOString()
            }
          })
        });

        if (paymentResponse.ok) {
          const paymentData = await paymentResponse.json();
          console.log('✅ Payment API Response:', paymentData);
          
          if (paymentData.success || paymentData.paymentUrl || paymentData.paymentLink) {
            testResults.payment.status = 'success';
            testResults.payment.message = paymentData.isMock 
              ? 'Payment API working (using mock/test mode)'
              : 'Payment API working (live mode)';
            testResults.payment.data = paymentData;
          } else {
            testResults.payment.status = 'warning';
            testResults.payment.message = 'Payment API responded but no payment URL received';
            testResults.payment.data = paymentData;
          }
        } else {
          const errorData = await paymentResponse.text();
          console.error('❌ Payment API Error:', errorData);
          testResults.payment.status = 'error';
          testResults.payment.message = `HTTP ${paymentResponse.status}: ${errorData}`;
        }
      } catch (error) {
        console.error('❌ Payment API Exception:', error);
        testResults.payment.status = 'error';
        testResults.payment.message = error instanceof Error ? error.message : 'Unknown error';
      }

      // Test 2: Shipping Rates
      console.log('🧪 Testing Shipping API...');
      try {
        const shippingResponse = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/shipping/rates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken') || 'mock-jwt-development-token'}`
          },
          body: JSON.stringify({
            toCountry: 'usa',
            toPostalCode: '10001',
            toCity: 'New York',
            items: [
              { productId: 'test-1', quantity: 2, price: 50 }
            ]
          })
        });

        if (shippingResponse.ok) {
          const shippingData = await shippingResponse.json();
          console.log('✅ Shipping API Response:', shippingData);
          
          if (shippingData.success && shippingData.rates && shippingData.rates.length > 0) {
            testResults.shipping.status = 'success';
            testResults.shipping.message = shippingData.isMock
              ? `Shipping API working (using mock rates - ${shippingData.rates.length} options)`
              : `Shipping API working (live DHL rates - ${shippingData.rates.length} options)`;
            testResults.shipping.data = shippingData;
          } else {
            testResults.shipping.status = 'warning';
            testResults.shipping.message = 'Shipping API responded but no rates returned';
            testResults.shipping.data = shippingData;
          }
        } else {
          const errorData = await shippingResponse.text();
          console.error('❌ Shipping API Error:', errorData);
          testResults.shipping.status = 'error';
          testResults.shipping.message = `HTTP ${shippingResponse.status}: ${errorData}`;
        }
      } catch (error) {
        console.error('❌ Shipping API Exception:', error);
        testResults.shipping.status = 'error';
        testResults.shipping.message = error instanceof Error ? error.message : 'Unknown error';
      }

      setResults(testResults);

      // Show summary toast
      const allSuccess = testResults.payment.status === 'success' && testResults.shipping.status === 'success';
      const anyError = testResults.payment.status === 'error' || testResults.shipping.status === 'error';
      
      if (allSuccess) {
        toast.success('All tests passed! ✅');
      } else if (anyError) {
        toast.error('Some tests failed. Check results below.');
      } else {
        toast.warning('Tests completed with warnings.');
      }

    } catch (error) {
      console.error('Test execution error:', error);
      toast.error('Test execution failed');
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <CheckCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🧪 Payment & Shipping API Test Suite</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700">
              This test suite verifies that the Flutterwave payment and DHL shipping APIs are properly configured and working.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">What This Tests:</h4>
              <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
                <li>Payment initialization with Flutterwave</li>
                <li>Shipping rate calculation with DHL</li>
                <li>API endpoint connectivity</li>
                <li>Response format validation</li>
              </ul>
            </div>
            <Button 
              onClick={runTests} 
              disabled={testing}
              className="bg-[#2d5016] hover:bg-[#1f3810] w-full"
            >
              {testing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                'Run API Tests'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {results && (
          <div className="space-y-4">
            {/* Payment Test Result */}
            <Card className={`border-2 ${getStatusColor(results.payment.status)}`}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Payment API Test</span>
                  </div>
                  {getStatusIcon(results.payment.status)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium mb-1">Status:</p>
                  <p className="text-sm">{results.payment.message}</p>
                </div>
                {results.payment.data && (
                  <div>
                    <p className="font-medium mb-1">Response Data:</p>
                    <div className="bg-white rounded border p-3 text-xs font-mono overflow-auto max-h-48">
                      <pre>{JSON.stringify(results.payment.data, null, 2)}</pre>
                    </div>
                  </div>
                )}
                {results.payment.data?.paymentUrl && (
                  <div className="bg-white border rounded p-3">
                    <p className="text-sm font-medium mb-1">Payment URL Generated:</p>
                    <p className="text-xs text-blue-600 break-all">{results.payment.data.paymentUrl}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Shipping Test Result */}
            <Card className={`border-2 ${getStatusColor(results.shipping.status)}`}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Shipping API Test</span>
                  </div>
                  {getStatusIcon(results.shipping.status)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium mb-1">Status:</p>
                  <p className="text-sm">{results.shipping.message}</p>
                </div>
                {results.shipping.data && (
                  <div>
                    <p className="font-medium mb-1">Response Data:</p>
                    <div className="bg-white rounded border p-3 text-xs font-mono overflow-auto max-h-48">
                      <pre>{JSON.stringify(results.shipping.data, null, 2)}</pre>
                    </div>
                  </div>
                )}
                {results.shipping.data?.rates && results.shipping.data.rates.length > 0 && (
                  <div className="bg-white border rounded p-3">
                    <p className="text-sm font-medium mb-2">Shipping Options ({results.shipping.data.rates.length}):</p>
                    <div className="space-y-2">
                      {results.shipping.data.rates.map((rate: any, index: number) => (
                        <div key={index} className="text-xs border-l-2 border-green-500 pl-2">
                          <p className="font-medium">{rate.productName}</p>
                          <p className="text-gray-600">
                            ${rate.totalPrice?.[0]?.price || 'N/A'} - 
                            Delivery: {rate.deliveryCapabilities?.estimatedDeliveryDateAndTime 
                              ? new Date(rate.deliveryCapabilities.estimatedDeliveryDateAndTime).toLocaleDateString()
                              : 'N/A'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Test Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>Payment API:</span>
                    <span className={`font-semibold ${
                      results.payment.status === 'success' ? 'text-green-600' :
                      results.payment.status === 'error' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {results.payment.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>Shipping API:</span>
                    <span className={`font-semibold ${
                      results.shipping.status === 'success' ? 'text-green-600' :
                      results.shipping.status === 'error' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {results.shipping.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800">
                    💡 Check the browser console for detailed logs from each API call.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>📋 Interpretation Guide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <h4 className="font-semibold mb-1">✅ Success:</h4>
              <p className="text-gray-700">API is working correctly. May indicate mock/test mode.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">⚠️ Warning:</h4>
              <p className="text-gray-700">API responded but returned unexpected data. Check response details.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">❌ Error:</h4>
              <p className="text-gray-700">API call failed. Check server logs and configuration.</p>
            </div>
            <div className="mt-4 pt-3 border-t">
              <h4 className="font-semibold mb-2">Common Issues:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Mock mode is normal for development without API keys</li>
                <li>HTTP 401/403: Check authentication token</li>
                <li>HTTP 500: Check server function deployment</li>
                <li>Network errors: Check Supabase Edge Function status</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
