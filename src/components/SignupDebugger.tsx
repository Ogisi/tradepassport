import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface TestStep {
  name: string;
  status: 'success' | 'error' | 'warning' | 'info' | 'running';
  details?: string;
  error?: any;
  recommendation?: string;
  userData?: any;
}

interface TestResults {
  timestamp: string;
  steps: TestStep[];
  error?: string;
}

export function SignupDebugger() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<TestResults | null>(null);

  const testSignup = async () => {
    if (!email || !password || !firstName || !lastName) {
      alert('Please fill in all fields');
      return;
    }

    setTesting(true);
    setResults(null);

    const testResults: TestResults = {
      timestamp: new Date().toISOString(),
      steps: [],
    };

    try {
      // Step 1: Check users table
      testResults.steps.push({ name: 'Checking users table...', status: 'running' });
      const { error: tableError } = await supabase
        .from('users')
        .select('id')
        .limit(1);

      if (tableError) {
        testResults.steps[0] = {
          name: 'Users table check',
          status: 'error',
          details: `Table error: ${tableError.message}`,
        };
        setResults(testResults);
        setTesting(false);
        return;
      }

      testResults.steps[0] = {
        name: 'Users table check',
        status: 'success',
        details: 'Users table exists and is accessible',
      };

      // Step 2: Attempt auth signup
      testResults.steps.push({ name: 'Creating auth user...', status: 'running' });
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            full_name: `${firstName} ${lastName}`,
          },
        },
      });

      if (authError) {
        testResults.steps[1] = {
          name: 'Auth signup',
          status: 'error',
          details: authError.message,
        };
        setResults(testResults);
        setTesting(false);
        return;
      }

      testResults.steps[1] = {
        name: 'Auth signup',
        status: 'success',
        details: `User created with ID: ${authData.user?.id}`,
      };

      // Step 3: Wait for trigger
      testResults.steps.push({ name: 'Waiting for trigger...', status: 'running' });
      await new Promise(resolve => setTimeout(resolve, 2000));
      testResults.steps[2] = {
        name: 'Trigger wait',
        status: 'success',
        details: 'Waited 2 seconds for trigger to execute',
      };

      // Step 4: Check if user exists in database
      testResults.steps.push({ name: 'Checking database record...', status: 'running' });
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user?.id)
        .single();

      if (userError) {
        if (userError.code === 'PGRST116') {
          testResults.steps[3] = {
            name: 'Database record check',
            status: 'error',
            details: '❌ USER NOT FOUND IN DATABASE - TRIGGER FAILED!',
            recommendation: 'Run /supabase/CORRECT_SIGNUP_FIX.sql to fix the trigger',
          };
        } else if (userError.message.includes('infinite recursion')) {
          testResults.steps[3] = {
            name: 'Database record check',
            status: 'error',
            details: '❌ INFINITE RECURSION IN RLS POLICIES!',
            recommendation: '🚨 URGENT: Run /supabase/FIX_INFINITE_RECURSION_NOW.sql immediately!',
            error: userError.message,
          };
        } else {
          testResults.steps[3] = {
            name: 'Database record check',
            status: 'error',
            details: `Database error: ${userError.message}`,
            recommendation: userError.message.includes('policy') 
              ? 'This looks like an RLS policy issue. Try running /supabase/FIX_INFINITE_RECURSION_NOW.sql'
              : undefined,
          };
        }
      } else {
        testResults.steps[3] = {
          name: 'Database record check',
          status: 'success',
          details: `✅ User record found! Email: ${userData.email}`,
          userData,
        };
      }

      // Step 5: Try manual insert if trigger failed
      if (userError && userError.code === 'PGRST116') {
        testResults.steps.push({ name: 'Attempting manual insert...', status: 'running' });
        const { data: manualUser, error: manualError } = await supabase
          .from('users')
          .insert([
            {
              id: authData.user?.id,
              auth_id: authData.user?.id,
              email: email,
              first_name: firstName,
              last_name: lastName,
              full_name: `${firstName} ${lastName}`,
              role: 'customer',
              is_admin: false,
              is_product_seller: false,
              is_book_seller: false,
            },
          ])
          .select()
          .single();

        if (manualError) {
          testResults.steps[4] = {
            name: 'Manual insert',
            status: 'error',
            details: `Manual insert failed: ${manualError.message}`,
            recommendation: 'RLS policies are blocking the insert. Run CORRECT_SIGNUP_FIX.sql',
          };
        } else {
          testResults.steps[4] = {
            name: 'Manual insert',
            status: 'success',
            details: '✅ Manual insert succeeded! User record created.',
            userData: manualUser,
            recommendation: 'The trigger is not working. Run CORRECT_SIGNUP_FIX.sql to fix it.',
          };
        }
      }

      // Step 6: Cleanup
      testResults.steps.push({ name: 'Cleaning up...', status: 'running' });
      
      if (authData.user?.id) {
        await supabase.from('users').delete().eq('id', authData.user.id);
      }
      
      testResults.steps[testResults.steps.length - 1] = {
        name: 'Cleanup',
        status: 'warning',
        details: 'Database record deleted. Auth user remains (delete manually from Supabase Dashboard)',
      };

      setResults(testResults);
    } catch (error: any) {
      testResults.error = error.message;
      setResults(testResults);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'running':
        return <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>🔧 Signup Debugger & Tester</CardTitle>
          <p className="text-sm text-gray-600">
            This tool tests your signup flow and shows you exactly where it fails.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Before running this test:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                <li>First run <code className="bg-gray-100 px-1 rounded text-xs">/supabase/QUICK_APP_RECOVERY.sql</code> if your app isn't loading</li>
                <li>Then run <code className="bg-gray-100 px-1 rounded text-xs">/supabase/CORRECT_SIGNUP_FIX.sql</code> to fix signup</li>
                <li>Use a UNIQUE test email you've never used before</li>
                <li>Delete the test auth user from Supabase Dashboard afterwards</li>
              </ol>
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="John"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="test@example.com"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters"
            />
          </div>

          <Button
            onClick={testSignup}
            disabled={testing}
            className="w-full"
          >
            {testing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Testing Signup Flow...
              </>
            ) : (
              'Run Signup Test'
            )}
          </Button>

          {results && (
            <div className="mt-6 space-y-4">
              <h3 className="font-semibold text-lg">Test Results</h3>
              
              {results.steps.map((step, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  {getStatusIcon(step.status)}
                  <div className="flex-1">
                    <p className="font-medium">{step.name}</p>
                    {step.details && (
                      <p className="text-sm text-gray-600 mt-1">{step.details}</p>
                    )}
                    {step.recommendation && (
                      <Alert className="mt-2">
                        <AlertDescription className="text-sm">
                          <strong>Recommendation:</strong> {step.recommendation}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </div>
              ))}

              {results.error && (
                <Alert>
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Fatal Error:</strong> {results.error}
                  </AlertDescription>
                </Alert>
              )}

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Next Steps:</strong>
                  {results.steps.some((s) => s.status === 'error') ? (
                    <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                      <li>Run <code className="bg-gray-100 px-1 rounded text-xs">/supabase/CORRECT_SIGNUP_FIX.sql</code></li>
                      <li>Delete the test auth user from Supabase Dashboard</li>
                      <li>Run this test again</li>
                    </ol>
                  ) : (
                    <p className="mt-2 text-sm">✅ All tests passed! Delete the test user from Supabase Dashboard → Authentication.</p>
                  )}
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
