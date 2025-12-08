import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function QuickFixPanel() {
  const [status, setStatus] = useState<{
    backend: 'unknown' | 'ok' | 'error';
    auth: 'unknown' | 'ok' | 'missing';
    cart: 'unknown' | 'ok' | 'empty';
  }>({
    backend: 'unknown',
    auth: 'unknown',
    cart: 'unknown'
  });

  const checkStatus = async () => {
    // Check backend
    try {
      const response = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health');
      setStatus(prev => ({ ...prev, backend: response.ok ? 'ok' : 'error' }));
    } catch (error) {
      setStatus(prev => ({ ...prev, backend: 'error' }));
    }

    // Check auth
    const token = localStorage.getItem('authToken');
    setStatus(prev => ({ ...prev, auth: token ? 'ok' : 'missing' }));

    // Check cart
    const cart = localStorage.getItem('mockCart');
    setStatus(prev => ({ ...prev, cart: cart && JSON.parse(cart).length > 0 ? 'ok' : 'empty' }));
  };

  const fixAuth = () => {
    localStorage.setItem('authToken', 'mock-jwt-development-token');
    toast.success('Auth token set!');
    checkStatus();
  };

  const clearCache = () => {
    localStorage.clear();
    toast.success('Cache cleared! Please login again.');
    setTimeout(() => window.location.reload(), 1000);
  };

  const testBackend = async () => {
    try {
      toast.info('Testing backend...');
      const response = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health');
      if (response.ok) {
        toast.success('Backend is working!');
        checkStatus();
      } else {
        toast.error(`Backend returned status: ${response.status}`);
      }
    } catch (error) {
      toast.error('Cannot connect to backend. Check console for details.');
      console.error('Backend test failed:', error);
    }
  };

  React.useEffect(() => {
    checkStatus();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Quick Fix Panel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Indicators */}
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">Backend Server</span>
              {status.backend === 'ok' && <CheckCircle className="text-green-600" />}
              {status.backend === 'error' && <XCircle className="text-red-600" />}
              {status.backend === 'unknown' && <AlertCircle className="text-gray-400" />}
              <span className="text-sm text-gray-600">{status.backend}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">Auth Token</span>
              {status.auth === 'ok' && <CheckCircle className="text-green-600" />}
              {status.auth === 'missing' && <XCircle className="text-red-600" />}
              <span className="text-sm text-gray-600">{status.auth}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">Shopping Cart</span>
              {status.cart === 'ok' && <CheckCircle className="text-green-600" />}
              {status.cart === 'empty' && <AlertCircle className="text-yellow-600" />}
              <span className="text-sm text-gray-600">{status.cart}</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Button 
              onClick={checkStatus} 
              className="w-full"
              variant="outline"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Status
            </Button>

            {status.backend === 'error' && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Backend Not Reachable</strong>
                  <br />
                  The Supabase Edge Function is not responding. This could mean:
                  <ul className="list-disc list-inside mt-2 text-sm">
                    <li>The function is not deployed</li>
                    <li>CORS is blocking the request</li>
                    <li>Network connectivity issue</li>
                  </ul>
                  <Button onClick={testBackend} size="sm" className="mt-2">
                    Test Backend
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {status.auth === 'missing' && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Auth Token Missing</strong>
                  <br />
                  You need to login or set a mock token for testing.
                  <Button onClick={fixAuth} size="sm" className="mt-2 w-full">
                    Set Mock Token
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <Button 
              onClick={clearCache} 
              variant="destructive"
              className="w-full"
            >
              Clear Cache & Reload
            </Button>
          </div>

          {/* Instructions */}
          <div className="text-sm text-gray-600 space-y-2 pt-4 border-t">
            <p><strong>How to fix "Failed to place order":</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Make sure Backend Server status is "ok"</li>
              <li>Ensure you're logged in or have an auth token</li>
              <li>Add items to your cart</li>
              <li>Fill in all required checkout fields</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manual Tests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <a 
            href="https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/health" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block"
          >
            <Button variant="outline" className="w-full">
              Test Health Endpoint
            </Button>
          </a>

          <Button 
            onClick={() => window.location.href = '?page=test-order'} 
            variant="outline"
            className="w-full"
          >
            Run Order Test Suite
          </Button>

          <Button 
            onClick={() => {
              const token = localStorage.getItem('authToken');
              console.log('Auth Token:', token);
              alert(`Auth Token: ${token || 'Not set'}`);
            }} 
            variant="outline"
            className="w-full"
          >
            Show Auth Token
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
