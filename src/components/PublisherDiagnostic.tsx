import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle, XCircle, RefreshCw, Database, User, Shield } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../lib/AuthContext';

interface DiagnosticResult {
  name: string;
  status: 'success' | 'error' | 'warning' | 'info';
  message: string;
  details?: any;
}

export function PublisherDiagnostic() {
  const { user, refreshUser } = useAuth();
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [loading, setLoading] = useState(false);

  const runDiagnostics = async () => {
    setLoading(true);
    const diagnosticResults: DiagnosticResult[] = [];

    try {
      // Test 1: Check authentication
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        diagnosticResults.push({
          name: 'Authentication',
          status: 'error',
          message: 'No active session found. Please log in.',
          details: sessionError
        });
      } else {
        diagnosticResults.push({
          name: 'Authentication',
          status: 'success',
          message: `Authenticated as ${session.user.email}`,
          details: { userId: session.user.id }
        });

        // Test 2: Check user record exists
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (userError) {
          diagnosticResults.push({
            name: 'User Record',
            status: 'error',
            message: `Failed to fetch user record: ${userError.message}`,
            details: userError
          });
        } else if (!userData) {
          diagnosticResults.push({
            name: 'User Record',
            status: 'error',
            message: 'User record not found in database',
            details: null
          });
        } else {
          diagnosticResults.push({
            name: 'User Record',
            status: 'success',
            message: 'User record found in database',
            details: {
              id: userData.id,
              email: userData.email,
              is_book_seller: userData.is_book_seller,
              is_product_seller: userData.is_product_seller,
              auth_id: userData.auth_id
            }
          });

          // Test 3: Check columns exist
          const hasBookSeller = 'is_book_seller' in userData;
          const hasAuthId = 'auth_id' in userData;
          
          if (!hasBookSeller) {
            diagnosticResults.push({
              name: 'Database Schema',
              status: 'error',
              message: 'Missing is_book_seller column. Run PUBLISHER_FIX_COMPLETE.sql',
              details: { hasBookSeller, hasAuthId }
            });
          } else if (!hasAuthId) {
            diagnosticResults.push({
              name: 'Database Schema',
              status: 'warning',
              message: 'Missing auth_id column. Run PUBLISHER_FIX_COMPLETE.sql',
              details: { hasBookSeller, hasAuthId }
            });
          } else {
            diagnosticResults.push({
              name: 'Database Schema',
              status: 'success',
              message: 'All required columns present',
              details: { hasBookSeller, hasAuthId }
            });
          }

          // Test 4: Check auth_id sync
          if (userData.auth_id !== userData.id) {
            diagnosticResults.push({
              name: 'Auth ID Sync',
              status: 'warning',
              message: 'auth_id does not match id. This may cause RLS issues.',
              details: { id: userData.id, auth_id: userData.auth_id }
            });
          } else {
            diagnosticResults.push({
              name: 'Auth ID Sync',
              status: 'success',
              message: 'auth_id properly synced with id',
              details: { id: userData.id, auth_id: userData.auth_id }
            });
          }

          // Test 5: Check if can update
          const testUpdate = await supabase
            .from('users')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', session.user.id)
            .select();

          if (testUpdate.error) {
            diagnosticResults.push({
              name: 'Update Permission',
              status: 'error',
              message: `Cannot update user record: ${testUpdate.error.message}. Check RLS policies.`,
              details: testUpdate.error
            });
          } else {
            diagnosticResults.push({
              name: 'Update Permission',
              status: 'success',
              message: 'User can update their own record',
              details: null
            });
          }

          // Test 6: Check React state
          if (!user) {
            diagnosticResults.push({
              name: 'React State',
              status: 'error',
              message: 'User not loaded in React context',
              details: null
            });
          } else {
            diagnosticResults.push({
              name: 'React State',
              status: 'success',
              message: 'User loaded in React context',
              details: {
                isBookSeller: user.isBookSeller,
                isProductSeller: user.isProductSeller,
                isSeller: user.isSeller
              }
            });

            // Test 7: Check state vs database sync
            if (user.isBookSeller !== userData.is_book_seller) {
              diagnosticResults.push({
                name: 'State Synchronization',
                status: 'warning',
                message: 'React state does not match database',
                details: {
                  reactState: user.isBookSeller,
                  databaseState: userData.is_book_seller
                }
              });
            } else {
              diagnosticResults.push({
                name: 'State Synchronization',
                status: 'success',
                message: 'React state matches database',
                details: null
              });
            }
          }
        }

        // Test 8: Check RLS policies
        const { data: policies, error: policyError } = await supabase
          .rpc('get_user_policies', {})
          .single();

        if (!policyError && policies) {
          diagnosticResults.push({
            name: 'RLS Policies',
            status: 'info',
            message: 'RLS policies found',
            details: policies
          });
        } else {
          // RPC might not exist, that's okay
          diagnosticResults.push({
            name: 'RLS Policies',
            status: 'info',
            message: 'Unable to check RLS policies (this is normal)',
            details: null
          });
        }
      }
    } catch (error: any) {
      diagnosticResults.push({
        name: 'General Error',
        status: 'error',
        message: error.message || 'Unknown error occurred',
        details: error
      });
    }

    setResults(diagnosticResults);
    setLoading(false);
  };

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'info':
        return <AlertCircle className="h-5 w-5 text-blue-600" />;
    }
  };

  const getStatusBadge = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-600">Pass</Badge>;
      case 'error':
        return <Badge className="bg-red-600">Fail</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-600">Warning</Badge>;
      case 'info':
        return <Badge className="bg-blue-600">Info</Badge>;
    }
  };

  const handleForceSync = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('No session found');
        return;
      }

      // Force update auth_id
      await supabase
        .from('users')
        .update({ auth_id: session.user.id })
        .eq('id', session.user.id);

      // Refresh user state
      await refreshUser();
      
      alert('Forced sync complete! Run diagnostics again.');
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTestPublisher = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('No session found');
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .update({ is_book_seller: true })
        .eq('id', session.user.id)
        .select()
        .single();

      if (error) {
        alert(`Update failed: ${error.message}\n\nCode: ${error.code}\n\nRun PUBLISHER_FIX_COMPLETE.sql in Supabase`);
      } else {
        alert('Update successful! Refreshing state...');
        await refreshUser();
        setTimeout(() => runDiagnostics(), 1000);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-6 w-6" />
              <span>Publisher Functionality Diagnostic</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">
                This tool helps diagnose issues with the "Become a Digital Products Publisher" functionality.
              </p>
              
              <div className="flex flex-wrap gap-2">
                <Button onClick={runDiagnostics} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Run Diagnostics
                </Button>
                
                <Button onClick={handleForceSync} disabled={loading} variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  Force Sync auth_id
                </Button>
                
                <Button onClick={handleTestPublisher} disabled={loading} variant="outline">
                  <User className="h-4 w-4 mr-2" />
                  Test Publisher Update
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {results.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Diagnostic Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.map((result, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(result.status)}
                        <h3 className="font-semibold">{result.name}</h3>
                      </div>
                      {getStatusBadge(result.status)}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{result.message}</p>
                    {result.details && (
                      <details className="text-xs">
                        <summary className="cursor-pointer text-blue-600 hover:text-blue-800">
                          Show details
                        </summary>
                        <pre className="mt-2 p-2 bg-gray-100 rounded overflow-x-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                ))}

                {/* Summary */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-green-600 font-semibold">
                        {results.filter(r => r.status === 'success').length}
                      </div>
                      <div className="text-gray-600">Passed</div>
                    </div>
                    <div>
                      <div className="text-red-600 font-semibold">
                        {results.filter(r => r.status === 'error').length}
                      </div>
                      <div className="text-gray-600">Failed</div>
                    </div>
                    <div>
                      <div className="text-yellow-600 font-semibold">
                        {results.filter(r => r.status === 'warning').length}
                      </div>
                      <div className="text-gray-600">Warnings</div>
                    </div>
                    <div>
                      <div className="text-blue-600 font-semibold">
                        {results.filter(r => r.status === 'info').length}
                      </div>
                      <div className="text-gray-600">Info</div>
                    </div>
                  </div>
                </div>

                {/* Next Steps */}
                {results.some(r => r.status === 'error' || r.status === 'warning') && (
                  <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center">
                      <AlertCircle className="h-5 w-5 mr-2 text-yellow-600" />
                      Recommended Actions
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                      {results.some(r => r.name === 'Database Schema' && r.status === 'error') && (
                        <li>Run <code className="bg-gray-200 px-1 rounded">/supabase/PUBLISHER_FIX_COMPLETE.sql</code> in Supabase SQL Editor</li>
                      )}
                      {results.some(r => r.name === 'Update Permission' && r.status === 'error') && (
                        <li>RLS policies are blocking updates. Run the SQL fix to recreate policies.</li>
                      )}
                      {results.some(r => r.name === 'Auth ID Sync' && r.status === 'warning') && (
                        <li>Click "Force Sync auth_id" button above to fix the sync issue.</li>
                      )}
                      {results.some(r => r.name === 'State Synchronization' && r.status === 'warning') && (
                        <li>Log out and log back in to refresh your session.</li>
                      )}
                      <li>See <code className="bg-gray-200 px-1 rounded">/PUBLISHER_FIX_GUIDE.md</code> for detailed instructions</li>
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
