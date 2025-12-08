import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Dashboard Diagnostic Component
 * 
 * This component helps debug dashboard access issues.
 * Add it temporarily to your App.tsx to see what's happening.
 * 
 * Usage in App.tsx:
 * import { DashboardDiagnostic } from './components/DashboardDiagnostic';
 * 
 * Then render it somewhere:
 * <DashboardDiagnostic />
 */

interface DiagnosticResult {
  check: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

export function DashboardDiagnostic() {
  const { user, hasMultipleRoles, refreshUser } = useAuth();
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [dbUser, setDbUser] = useState<any>(null);

  const runDiagnostics = async () => {
    setLoading(true);
    const diagnosticResults: DiagnosticResult[] = [];

    // Check 1: User logged in
    if (user) {
      diagnosticResults.push({
        check: 'User Authentication',
        status: 'pass',
        message: `Logged in as ${user.email}`,
        details: { userId: user.id }
      });
    } else {
      diagnosticResults.push({
        check: 'User Authentication',
        status: 'fail',
        message: 'Not logged in',
      });
      setResults(diagnosticResults);
      setLoading(false);
      return;
    }

    // Check 2: Auth session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (session?.user) {
      diagnosticResults.push({
        check: 'Supabase Session',
        status: 'pass',
        message: 'Valid session found',
        details: { authUserId: session.user.id }
      });
    } else {
      diagnosticResults.push({
        check: 'Supabase Session',
        status: 'fail',
        message: sessionError?.message || 'No session found',
      });
    }

    // Check 3: Fetch user from database
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (userData) {
      setDbUser(userData);
      diagnosticResults.push({
        check: 'Database User Record',
        status: 'pass',
        message: 'User found in database',
        details: {
          is_book_seller: userData.is_book_seller,
          is_product_seller: userData.is_product_seller,
          auth_id: userData.auth_id
        }
      });
    } else {
      diagnosticResults.push({
        check: 'Database User Record',
        status: 'fail',
        message: userError?.message || 'User not found in database',
      });
    }

    // Check 4: Context vs Database comparison
    if (userData) {
      const contextMatch = user.isBookSeller === userData.is_book_seller;
      diagnosticResults.push({
        check: 'Context Sync',
        status: contextMatch ? 'pass' : 'fail',
        message: contextMatch 
          ? 'React context matches database' 
          : 'React context OUT OF SYNC with database',
        details: {
          contextIsBookSeller: user.isBookSeller,
          databaseIsBookSeller: userData.is_book_seller
        }
      });
    }

    // Check 5: Required columns exist
    const requiredFields = ['is_book_seller', 'is_product_seller', 'auth_id'];
    const missingFields = requiredFields.filter(field => !(field in (userData || {})));
    
    if (missingFields.length === 0) {
      diagnosticResults.push({
        check: 'Database Schema',
        status: 'pass',
        message: 'All required fields exist',
      });
    } else {
      diagnosticResults.push({
        check: 'Database Schema',
        status: 'fail',
        message: `Missing fields: ${missingFields.join(', ')}`,
        details: { missingFields }
      });
    }

    // Check 6: Dashboard routing logic
    const isProductSeller = user.isProductSeller || user.isSeller;
    const isBookSeller = user.isBookSeller;
    
    let expectedDashboard = 'Account Page (Buyer)';
    if (hasMultipleRoles) {
      expectedDashboard = 'Tabbed Interface (Multiple Roles)';
    } else if (isProductSeller && !isBookSeller) {
      expectedDashboard = 'Marketplace Dashboard';
    } else if (isBookSeller && !isProductSeller) {
      expectedDashboard = 'Digital Products Dashboard';
    }

    diagnosticResults.push({
      check: 'Dashboard Routing',
      status: 'pass',
      message: `Expected: ${expectedDashboard}`,
      details: {
        isProductSeller,
        isBookSeller,
        hasMultipleRoles,
        expectedDashboard
      }
    });

    // Check 7: RLS Policy test
    try {
      const { error: updateError } = await supabase
        .from('users')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (updateError) {
        diagnosticResults.push({
          check: 'RLS Update Policy',
          status: 'fail',
          message: `Cannot update own record: ${updateError.message}`,
        });
      } else {
        diagnosticResults.push({
          check: 'RLS Update Policy',
          status: 'pass',
          message: 'Can update own record',
        });
      }
    } catch (error: any) {
      diagnosticResults.push({
        check: 'RLS Update Policy',
        status: 'fail',
        message: error.message,
      });
    }

    setResults(diagnosticResults);
    setLoading(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, [user]);

  const getStatusIcon = (status: 'pass' | 'fail' | 'warning') => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const handleForcePublisher = async () => {
    if (!user) return;
    
    const { error } = await supabase
      .from('users')
      .update({ 
        is_book_seller: true,
        auth_id: user.id 
      })
      .eq('id', user.id);

    if (error) {
      alert(`Error: ${error.message}`);
    } else {
      alert('✅ Force updated! Refreshing user data...');
      await refreshUser();
      await runDiagnostics();
    }
  };

  return (
    <Card className="max-w-4xl mx-auto my-8">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>🔍 Dashboard Diagnostic Tool</span>
          <Button 
            onClick={runDiagnostics} 
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Diagnostic Results */}
          {results.map((result, index) => (
            <div 
              key={index}
              className={`p-4 rounded-lg border ${
                result.status === 'pass' 
                  ? 'bg-green-50 border-green-200' 
                  : result.status === 'fail'
                  ? 'bg-red-50 border-red-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {getStatusIcon(result.status)}
                <div className="flex-1">
                  <h3 className="font-medium">{result.check}</h3>
                  <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                  {result.details && (
                    <pre className="mt-2 text-xs bg-white p-2 rounded overflow-auto">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Current State Summary */}
          {user && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium mb-3">Current State Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">React Context:</span>
                  <div className="mt-1">
                    <div>isBookSeller: {user.isBookSeller ? '✅ true' : '❌ false'}</div>
                    <div>isProductSeller: {user.isProductSeller ? '✅ true' : '❌ false'}</div>
                    <div>hasMultipleRoles: {hasMultipleRoles ? '✅ true' : '❌ false'}</div>
                  </div>
                </div>
                {dbUser && (
                  <div>
                    <span className="text-gray-600">Database:</span>
                    <div className="mt-1">
                      <div>is_book_seller: {dbUser.is_book_seller ? '✅ true' : '❌ false'}</div>
                      <div>is_product_seller: {dbUser.is_product_seller ? '✅ true' : '❌ false'}</div>
                      <div>auth_id: {dbUser.auth_id ? '✅ set' : '❌ missing'}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            <Button 
              onClick={handleForcePublisher}
              variant="destructive"
              size="sm"
            >
              🚨 Force Set as Digital Publisher
            </Button>
            <Button 
              onClick={() => refreshUser()}
              variant="outline"
              size="sm"
            >
              🔄 Refresh User Data
            </Button>
          </div>

          {/* Instructions */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm">
            <h4 className="font-medium mb-2">How to Fix Issues:</h4>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>If RLS Policy fails: Run <code className="bg-white px-1 rounded">/DASHBOARD_ACCESS_FIX.sql</code></li>
              <li>If Context out of sync: Click "Refresh User Data" button above</li>
              <li>If Database fields missing: Run <code className="bg-white px-1 rounded">/DASHBOARD_ACCESS_FIX.sql</code></li>
              <li>If nothing works: Click "Force Set as Digital Publisher" button</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
