import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function SimpleOrderTest() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testOrderAPI = async () => {
    setLoading(true);
    setResult('Testing...\n');
    
    try {
      // Step 1: Test health endpoint first
      setResult(prev => prev + '\n🔍 Step 1: Testing health endpoint...');
      const healthUrl = 'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health';
      console.log('Health URL:', healthUrl);
      
      const healthResponse = await fetch(healthUrl);
      const healthData = await healthResponse.json();
      setResult(prev => prev + `\n✅ Health: ${healthResponse.status} ${JSON.stringify(healthData)}`);
      console.log('Health response:', healthData);

      // Step 2: Test with mock order data
      setResult(prev => prev + '\n\n🔍 Step 2: Testing order creation...');
      const token = localStorage.getItem('authToken') || 'mock-jwt-development-token';
      setResult(prev => prev + `\nToken: ${token.substring(0, 30)}...`);
      
      const orderUrl = 'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/orders';
      console.log('Order URL:', orderUrl);
      console.log('Using token:', token);
      
      const testOrder = {
        customerId: 'test-user',
        items: [{
          productId: '1',
          quantity: 1,
          price: 100,
          sellerId: 'test-seller',
          product: {
            id: '1',
            name: 'Test Product',
            price: 100
          }
        }],
        total: 125,
        subtotal: 100,
        shippingFee: 20,
        tax: 5,
        shippingMethod: 'DHL Express',
        paymentMethod: 'flutterwave',
        shippingAddress: {
          fullName: 'Test User',
          email: 'test@example.com',
          phone: '+1234567890',
          street: '123 Test St',
          city: 'Lagos',
          country: 'nigeria'
        }
      };
      
      console.log('Order data:', testOrder);
      setResult(prev => prev + '\nSending request...');
      
      const orderResponse = await fetch(orderUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(testOrder)
      });
      
      setResult(prev => prev + `\nResponse status: ${orderResponse.status}`);
      console.log('Order response status:', orderResponse.status);
      
      if (orderResponse.ok) {
        const orderData = await orderResponse.json();
        setResult(prev => prev + `\n✅ Order created: ${JSON.stringify(orderData, null, 2)}`);
        console.log('Order data:', orderData);
        
        // Step 3: Test payment initialization
        setResult(prev => prev + '\n\n🔍 Step 3: Testing payment initialization...');
        const paymentUrl = 'https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/payments/initialize';
        
        const paymentPayload = {
          amount: 125,
          currency: 'USD',
          email: 'test@example.com',
          name: 'Test User',
          phone: '+1234567890',
          orderId: orderData.id,
          redirectUrl: window.location.origin + '/order-confirmation',
          metadata: { test: true }
        };
        
        console.log('Payment payload:', paymentPayload);
        
        const paymentResponse = await fetch(paymentUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(paymentPayload)
        });
        
        setResult(prev => prev + `\nPayment response status: ${paymentResponse.status}`);
        
        if (paymentResponse.ok) {
          const paymentData = await paymentResponse.json();
          setResult(prev => prev + `\n✅ Payment initialized: ${JSON.stringify(paymentData, null, 2)}`);
          console.log('Payment data:', paymentData);
        } else {
          const errorText = await paymentResponse.text();
          setResult(prev => prev + `\n❌ Payment failed: ${errorText}`);
          console.error('Payment error:', errorText);
        }
      } else {
        const errorText = await orderResponse.text();
        setResult(prev => prev + `\n❌ Order creation failed: ${errorText}`);
        console.error('Order error:', errorText);
      }
      
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      setResult(prev => prev + `\n\n❌ ERROR: ${errorMsg}`);
      console.error('Test error:', error);
      
      // Additional diagnostics
      if (errorMsg.includes('fetch')) {
        setResult(prev => prev + '\n\n⚠️ Network error detected. Possible causes:');
        setResult(prev => prev + '\n1. CORS issue - check Supabase function CORS settings');
        setResult(prev => prev + '\n2. Edge function not deployed or not running');
        setResult(prev => prev + '\n3. Network connectivity issue');
        setResult(prev => prev + '\n4. URL is incorrect');
      }
    } finally {
      setLoading(false);
    }
  };

  const testCORS = async () => {
    setLoading(true);
    setResult('Testing CORS...\n');
    
    try {
      // Simple fetch to check CORS
      const response = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health', {
        method: 'OPTIONS'
      });
      
      const headers = {
        'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
        'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
        'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
      };
      
      setResult(prev => prev + 'CORS Headers:\n' + JSON.stringify(headers, null, 2));
      console.log('CORS headers:', headers);
    } catch (error) {
      setResult(prev => prev + `\n❌ CORS test failed: ${error}`);
      console.error('CORS error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Order & Payment API Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button 
              onClick={testOrderAPI} 
              disabled={loading}
              className="bg-[#2d5016] hover:bg-[#1f3810]"
            >
              {loading ? 'Testing...' : 'Test Full Order Flow'}
            </Button>
            
            <Button 
              onClick={testCORS} 
              disabled={loading}
              variant="outline"
            >
              Test CORS
            </Button>
            
            <Button 
              onClick={() => setResult('')}
              variant="outline"
            >
              Clear
            </Button>
          </div>
          
          <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm min-h-[300px] max-h-[600px] overflow-y-auto whitespace-pre-wrap">
            {result || 'Click "Test Full Order Flow" to run diagnostics...'}
          </div>
          
          <div className="text-sm text-gray-600 space-y-2">
            <p><strong>This test will:</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Test the health endpoint to verify the server is running</li>
              <li>Create a test order with mock data</li>
              <li>Initialize a test payment with Flutterwave</li>
              <li>Display detailed error messages if anything fails</li>
            </ol>
            <p className="mt-4"><strong>Common Issues:</strong></p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Failed to fetch</strong>: CORS issue or Edge function not deployed</li>
              <li><strong>401 Unauthorized</strong>: Auth token issue</li>
              <li><strong>500 Server Error</strong>: Backend code error</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
