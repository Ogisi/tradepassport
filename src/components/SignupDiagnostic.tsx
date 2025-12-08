import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { AlertCircle, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function SignupDiagnostic() {
  const [email, setEmail] = useState('test' + Date.now() + '@example.com');
  const [password, setPassword] = useState('TestPassword123!');
  const [firstName, setFirstName] = useState('Test');
  const [lastName, setLastName] = useState('User');
  const [logs, setLogs] = useState<string[]>([]);
  const [testing, setTesting] = useState(false);

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    setLogs(prev => [...prev, `${emoji} ${message}`]);
  };

  const testSignup = async () => {
    setLogs([]);
    setTesting(true);

    try {
      addLog('Step 1: Testing Supabase Auth signup...');
      
      // Step 1: Auth signup
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });

      if (authError) {
        addLog(`Auth signup failed: ${authError.message}`, 'error');
        return;
      }

      if (!authData.user) {
        addLog('No user returned from auth signup', 'error');
        return;
      }

      addLog(`Auth user created: ${authData.user.id}`, 'success');
      addLog(`Email: ${authData.user.email}`);

      // Small delay to let any triggers run
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Step 2: Check if user was auto-created by trigger
      addLog('Step 2: Checking if user exists in database...');
      
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          addLog('User NOT found in database (trigger not installed or failed)', 'error');
          
          // Step 3: Try manual insert
          addLog('Step 3: Attempting manual insert...');
          
          const { data: insertedUser, error: insertError } = await supabase
            .from('users')
            .insert([
              {
                id: authData.user.id,
                auth_id: authData.user.id,
                email: email,
                first_name: firstName,
                last_name: lastName,
                is_product_seller: false,
                is_book_seller: false,
                is_admin: false,
              },
            ])
            .select()
            .single();

          if (insertError) {
            addLog(`Manual insert FAILED: ${insertError.message}`, 'error');
            addLog(`Error code: ${insertError.code}`, 'error');
            if (insertError.details) addLog(`Details: ${insertError.details}`, 'error');
            if (insertError.hint) addLog(`Hint: ${insertError.hint}`, 'error');
            
            addLog('', 'info');
            addLog('🔍 DIAGNOSIS: Missing INSERT policy on users table', 'error');
            addLog('This is a DATABASE CONFIGURATION issue.', 'error');
            addLog('See the fix instructions below!', 'error');
          } else {
            addLog('User created successfully via manual insert!', 'success');
            addLog('Note: This worked because you have INSERT permissions.', 'info');
            addLog('Regular users might not be able to do this - install the trigger!', 'info');
          }
        } else {
          addLog(`Database fetch error: ${fetchError.message}`, 'error');
        }
      } else {
        addLog('User FOUND in database (created by trigger)!', 'success');
        addLog('✅ PERFECT! Your signup trigger is working correctly.', 'success');
        addLog(JSON.stringify(existingUser, null, 2));
      }

      // Step 4: Cleanup - delete the test user
      addLog('');
      addLog('Step 4: Cleaning up test user...');
      
      // Delete from auth (using admin API if available)
      try {
        const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(
          authData.user.id
        );
        
        if (deleteAuthError) {
          addLog(`Auth user cleanup: May require manual deletion`, 'info');
        } else {
          addLog('Test user deleted from auth', 'success');
        }
      } catch (e) {
        addLog('Auth user cleanup: Requires admin permissions', 'info');
      }

      // Delete from database
      const { error: deleteDbError } = await supabase
        .from('users')
        .delete()
        .eq('id', authData.user.id);

      if (deleteDbError) {
        addLog(`Database cleanup: ${deleteDbError.message}`, 'info');
      } else {
        addLog('Test user deleted from database', 'success');
      }

      addLog('');
      addLog('✅ Diagnostic complete!', 'success');

    } catch (error: any) {
      addLog(`Unexpected error: ${error.message}`, 'error');
      console.error('Diagnostic error:', error);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="container mx-auto max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="h-6 w-6 text-blue-600" />
              <span>Signup Diagnostic Tool</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              This tool will test the signup process and identify any issues with user creation.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <Label>Test Email</Label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="test@example.com"
                />
              </div>

              <div>
                <Label>Test Password</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password123!"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <Input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First"
                  />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last"
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={testSignup}
              disabled={testing}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {testing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Running Diagnostic...
                </>
              ) : (
                'Run Signup Test'
              )}
            </Button>
          </CardContent>
        </Card>

        {logs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Diagnostic Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm max-h-[500px] overflow-y-auto">
                {logs.map((log, index) => (
                  <div key={index} className="mb-1">
                    {log}
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">What to look for:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>✅ If user is auto-created by trigger → Great! Signup should work</li>
                  <li>❌ If manual insert fails with "permission denied" → Missing INSERT policy</li>
                  <li>❌ If "new row violates row-level security" → RLS blocking the insert</li>
                  <li>❌ If user NOT found in database → No trigger installed</li>
                </ul>
              </div>

              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">🔧 Fix It Now:</h4>
                <ol className="text-sm text-green-800 space-y-2">
                  <li className="font-medium">1. Open your Supabase Dashboard → SQL Editor</li>
                  <li className="font-medium">2. Run the file: <code className="bg-green-100 px-2 py-1 rounded">/supabase/COMPREHENSIVE_SIGNUP_FIX.sql</code></li>
                  <li className="font-medium">3. Re-run this diagnostic to verify</li>
                  <li className="font-medium">4. Try signing up - it should work!</li>
                </ol>
                <p className="text-sm text-green-700 mt-3">
                  📖 See <code className="bg-green-100 px-2 py-1 rounded">SIGNUP_FIXED.md</code> for detailed instructions
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
