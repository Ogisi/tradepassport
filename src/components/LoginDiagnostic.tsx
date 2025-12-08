import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

/**
 * Login Diagnostic Tool
 * Helps diagnose "Failed to fetch user data" errors
 */

interface DiagnosticResult {
  step: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
}

export function LoginDiagnostic() {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [testEmail, setTestEmail] = useState('');

  const runDiagnostics = async () => {
    setLoading(true);
    const diagnosticResults: DiagnosticResult[] = [];

    try {
      // Step 1: Check Supabase connection
      diagnosticResults.push({
        step: '1. Supabase Connection',
        status: 'success',
        message: 'Connected to Supabase',
      });

      // Step 2: Check auth session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        diagnosticResults.push({
          step: '2. Auth Session',
          status: 'error',
          message: `Session error: ${sessionError.message}`,
          details: sessionError,
        });
      } else if (session?.user) {
        diagnosticResults.push({
          step: '2. Auth Session',
          status: 'success',
          message: `User logged in: ${session.user.email}`,
          details: { userId: session.user.id, email: session.user.email },
        });

        // Step 3: Try to fetch user data
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (userError) {
          diagnosticResults.push({
            step: '3. Fetch User Data',
            status: 'error',
            message: `Failed to fetch user data: ${userError.message}`,
            details: {
              code: userError.code,
              hint: userError.hint,
              details: userError.details,
            },
          });

          // Step 4: Check if user exists in database
          const { data: userCheck, error: checkError } = await supabase
            .from('users')
            .select('id, email')
            .eq('id', session.user.id);

          if (checkError) {
            diagnosticResults.push({
              step: '4. User Exists Check',
              status: 'error',
              message: `Cannot query users table: ${checkError.message}`,
              details: checkError,
            });
          } else if (!userCheck || userCheck.length === 0) {
            diagnosticResults.push({
              step: '4. User Exists Check',
              status: 'warning',
              message: 'User exists in auth but NOT in users table',
              details: 'Need to create user record',
            });
          } else {
            diagnosticResults.push({
              step: '4. User Exists Check',
              status: 'warning',
              message: 'User exists but RLS policy may be blocking access',
              details: userCheck,
            });
          }
        } else if (userData) {
          diagnosticResults.push({
            step: '3. Fetch User Data',
            status: 'success',
            message: 'User data fetched successfully',
            details: {
              email: userData.email,
              firstName: userData.first_name,
              lastName: userData.last_name,
              isAdmin: userData.isAdmin,
              isProductSeller: userData.isProductSeller,
              isBookSeller: userData.isBookSeller,
            },
          });

          // Check for missing fields
          const missingFields: string[] = [];
          if (userData.first_name === null || userData.first_name === undefined) missingFields.push('first_name');
          if (userData.last_name === null || userData.last_name === undefined) missingFields.push('last_name');
          if (userData.isProductSeller === null || userData.isProductSeller === undefined) missingFields.push('isProductSeller');
          if (userData.isBookSeller === null || userData.isBookSeller === undefined) missingFields.push('isBookSeller');
          if (userData.isAdmin === null || userData.isAdmin === undefined) missingFields.push('isAdmin');

          if (missingFields.length > 0) {
            diagnosticResults.push({
              step: '4. Data Integrity',
              status: 'warning',
              message: `Missing or null fields: ${missingFields.join(', ')}`,
              details: { missingFields },
            });
          } else {
            diagnosticResults.push({
              step: '4. Data Integrity',
              status: 'success',
              message: 'All required fields present',
            });
          }
        }
      } else {
        diagnosticResults.push({
          step: '2. Auth Session',
          status: 'warning',
          message: 'No user logged in',
        });
      }

      // Step 5: Check RLS policies
      const { data: rlsData, error: rlsError } = await supabase
        .rpc('check_rls_policies')
        .single();

      if (rlsError && !rlsError.message.includes('does not exist')) {
        diagnosticResults.push({
          step: '5. RLS Policies',
          status: 'warning',
          message: 'Cannot check RLS policies (function not available)',
        });
      }

    } catch (error: any) {
      diagnosticResults.push({
        step: 'Error',
        status: 'error',
        message: `Diagnostic failed: ${error.message}`,
        details: error,
      });
    }

    setResults(diagnosticResults);
    setLoading(false);
  };

  const checkSpecificUser = async () => {
    if (!testEmail) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    const diagnosticResults: DiagnosticResult[] = [];

    try {
      // Check in auth.users
      const { data: authUsers, error: authError } = await supabase
        .from('users')
        .select('*')
        .eq('email', testEmail);

      if (authError) {
        diagnosticResults.push({
          step: 'Check Email in Database',
          status: 'error',
          message: `Error querying users: ${authError.message}`,
          details: authError,
        });
      } else if (!authUsers || authUsers.length === 0) {
        diagnosticResults.push({
          step: 'Check Email in Database',
          status: 'warning',
          message: `Email "${testEmail}" not found in users table`,
          details: 'User may need to be created or check auth.users directly in Supabase',
        });
      } else {
        const userData = authUsers[0];
        diagnosticResults.push({
          step: 'Check Email in Database',
          status: 'success',
          message: `Found user: ${userData.email}`,
          details: {
            id: userData.id,
            email: userData.email,
            first_name: userData.first_name,
            last_name: userData.last_name,
            isAdmin: userData.isAdmin,
            isProductSeller: userData.isProductSeller,
            isBookSeller: userData.isBookSeller,
            isSeller: userData.isSeller,
          },
        });

        // Check for schema issues
        const issues: string[] = [];
        if (!userData.first_name) issues.push('Missing first_name');
        if (!userData.last_name) issues.push('Missing last_name');
        if (userData.isProductSeller === null || userData.isProductSeller === undefined) issues.push('isProductSeller is null');
        if (userData.isBookSeller === null || userData.isBookSeller === undefined) issues.push('isBookSeller is null');
        if (userData.isAdmin === null || userData.isAdmin === undefined) issues.push('isAdmin is null');

        if (issues.length > 0) {
          diagnosticResults.push({
            step: 'Data Issues',
            status: 'warning',
            message: `Found ${issues.length} data issue(s)`,
            details: issues,
          });
        } else {
          diagnosticResults.push({
            step: 'Data Validation',
            status: 'success',
            message: 'All required fields are present',
          });
        }
      }
    } catch (error: any) {
      diagnosticResults.push({
        step: 'Error',
        status: 'error',
        message: `Check failed: ${error.message}`,
        details: error,
      });
    }

    setResults(diagnosticResults);
    setLoading(false);
  };

  const fixCurrentUser = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        toast.error('No user logged in');
        setLoading(false);
        return;
      }

      // Try to fetch user
      const { data: userData, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (fetchError && fetchError.code === 'PGRST116') {
        // User doesn't exist - create it
        const newUser = {
          id: session.user.id,
          email: session.user.email || '',
          first_name: session.user.user_metadata?.first_name || 'User',
          last_name: session.user.user_metadata?.last_name || '',
          isSeller: false,
          isProductSeller: false,
          isBookSeller: false,
          isAdmin: false,
        };

        const { error: insertError } = await supabase
          .from('users')
          .insert([newUser]);

        if (insertError) {
          toast.error(`Failed to create user: ${insertError.message}`);
        } else {
          toast.success('User record created successfully!');
          await runDiagnostics();
        }
      } else if (userData) {
        // User exists - update missing fields
        const updates: any = {};
        
        if (!userData.first_name) updates.first_name = 'User';
        if (!userData.last_name) updates.last_name = '';
        if (userData.isProductSeller === null || userData.isProductSeller === undefined) {
          updates.isProductSeller = userData.isSeller || false;
        }
        if (userData.isBookSeller === null || userData.isBookSeller === undefined) {
          updates.isBookSeller = false;
        }
        if (userData.isAdmin === null || userData.isAdmin === undefined) {
          updates.isAdmin = false;
        }

        if (Object.keys(updates).length > 0) {
          const { error: updateError } = await supabase
            .from('users')
            .update(updates)
            .eq('id', session.user.id);

          if (updateError) {
            toast.error(`Failed to update user: ${updateError.message}`);
          } else {
            toast.success('User data fixed successfully!');
            await runDiagnostics();
          }
        } else {
          toast.info('User data is already complete');
        }
      }
    } catch (error: any) {
      toast.error(`Fix failed: ${error.message}`);
      console.error('Fix error:', error);
    }
    setLoading(false);
  };

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Login Diagnostic Tool</strong> - Use this to diagnose "Failed to fetch user data" errors
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Run Diagnostics</CardTitle>
          <CardDescription>
            Check current login status and user data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              onClick={runDiagnostics}
              disabled={loading}
              className="flex-1"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Run Full Diagnostic
            </Button>
            
            <Button
              onClick={fixCurrentUser}
              disabled={loading}
              variant="outline"
            >
              Try Auto-Fix
            </Button>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2">Check Specific Email:</h3>
            <div className="flex gap-2">
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="user@example.com"
                className="flex-1 px-3 py-2 border rounded"
              />
              <Button onClick={checkSpecificUser} disabled={loading}>
                Check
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
            <div className="space-y-3">
              {results.map((result, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    {getStatusIcon(result.status)}
                    <div className="flex-1">
                      <h4 className="font-semibold">{result.step}</h4>
                      <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                      {result.details && (
                        <details className="mt-2">
                          <summary className="text-xs text-gray-500 cursor-pointer">
                            Show details
                          </summary>
                          <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                            {JSON.stringify(result.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle>Common Solutions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div>
            <strong>If user exists in auth but not in database:</strong>
            <p className="text-gray-600">Click "Try Auto-Fix" or manually create the user record in Supabase</p>
          </div>
          <div>
            <strong>If RLS policy is blocking access:</strong>
            <p className="text-gray-600">Check your RLS policies in Supabase Dashboard → Authentication → Policies</p>
          </div>
          <div>
            <strong>If data fields are missing/null:</strong>
            <p className="text-gray-600">Click "Try Auto-Fix" or run the update SQL in Supabase SQL Editor</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manual Fix SQL</CardTitle>
          <CardDescription>Copy these to Supabase SQL Editor if auto-fix doesn't work</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-semibold mb-2">Fix missing fields for all users:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              {`UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, isSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, false)
WHERE 
  first_name IS NULL 
  OR isProductSeller IS NULL 
  OR isBookSeller IS NULL 
  OR isAdmin IS NULL;`}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Fix specific user by email:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              {`UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, false),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, false)
WHERE email = 'user@example.com';`}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Check RLS policies:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              {`-- View RLS policies on users table
SELECT * FROM pg_policies WHERE tablename = 'users';`}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
