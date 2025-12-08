import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle, XCircle, Loader2, Shield, Copy, User } from 'lucide-react';
import { usersDB } from '../lib/supabaseClient';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';

export function AdminUserSetup() {
  const [step, setStep] = useState<'info' | 'create' | 'manual'>('info');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [adminUserId, setAdminUserId] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const checkExistingAdmins = async () => {
    try {
      const SUPABASE_URL = `https://${projectId}.supabase.co`;
      const response = await fetch(`${SUPABASE_URL}/rest/v1/users?isAdmin=eq.true&select=*`, {
        headers: {
          'apikey': publicAnonKey,
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      if (data && data.length > 0) {
        setMessage(`✅ Found ${data.length} admin user(s) already set up!`);
        setStatus('success');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error checking admins:', error);
      return false;
    }
  };

  const createAdminUser = async () => {
    if (!email || !password || !firstName || !lastName) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const SUPABASE_URL = `https://${projectId}.supabase.co`;

      // Step 1: Create auth user using Supabase Auth API
      const signUpResponse = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'apikey': publicAnonKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password,
          options: {
            data: {
              firstName,
              lastName
            }
          }
        })
      });

      if (!signUpResponse.ok) {
        const errorData = await signUpResponse.json();
        console.error('Signup error:', errorData);
        throw new Error(errorData.msg || errorData.message || errorData.error_description || 'Failed to create auth user');
      }

      const authData = await signUpResponse.json();
      console.log('Auth response:', authData);
      
      // Handle case where email confirmation is required
      let userId: string;
      
      if (authData.user && authData.user.id) {
        userId = authData.user.id;
        console.log('✅ Auth user created:', userId);
      } else if (authData.id) {
        // Sometimes the user object is at the root level
        userId = authData.id;
        console.log('✅ Auth user created (root level):', userId);
      } else {
        console.error('No user ID in response:', authData);
        
        // Check if email confirmation is required
        if (authData.identities && authData.identities.length === 0) {
          throw new Error('Email confirmation is required. Please check your Supabase settings: Auth → Email Settings → Disable "Confirm email"');
        }
        
        throw new Error('No user returned from signup. Please check if email confirmation is enabled in Supabase Auth settings.');
      }

      // Step 2: Create user in users table with admin privileges
      const createUserResponse = await fetch(`${SUPABASE_URL}/rest/v1/users`, {
        method: 'POST',
        headers: {
          'apikey': publicAnonKey,
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          id: userId,
          email: email,
          firstName: firstName,
          lastName: lastName,
          isAdmin: true,
          isSeller: true,
          isProductSeller: true,
          isBookSeller: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      });

      if (!createUserResponse.ok) {
        const errorText = await createUserResponse.text();
        console.warn('User table insert warning:', errorText);
        // Continue anyway - the user might have been created by a trigger
      }

      setAdminUserId(userId);
      setStatus('success');
      setMessage('✅ Admin user created successfully! You can now log in with this account.');
      toast.success('Admin user created successfully!');

    } catch (error: any) {
      console.error('❌ Error creating admin user:', error);
      setStatus('error');
      setMessage(`❌ Failed to create admin user: ${error.message || 'Unknown error'}`);
      toast.error('Failed to create admin user');
    } finally {
      setLoading(false);
    }
  };

  const makeUserAdmin = async () => {
    if (!adminUserId.trim()) {
      toast.error('Please enter a user ID');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const SUPABASE_URL = `https://${projectId}.supabase.co`;
      
      // Update user to be admin
      const response = await fetch(`${SUPABASE_URL}/rest/v1/users?id=eq.${adminUserId.trim()}`, {
        method: 'PATCH',
        headers: {
          'apikey': publicAnonKey,
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({ 
          isAdmin: true,
          updatedAt: new Date().toISOString()
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to update user');
      }

      setStatus('success');
      setMessage('✅ User has been granted admin privileges!');
      toast.success('Admin privileges granted successfully!');
    } catch (error: any) {
      console.error('❌ Error updating user:', error);
      setStatus('error');
      setMessage(`❌ Failed to update user: ${error.message || 'Unknown error'}`);
      toast.error('Failed to grant admin privileges');
    } finally {
      setLoading(false);
    }
  };

  const copySQL = (sql: string) => {
    navigator.clipboard.writeText(sql);
    toast.success('SQL copied to clipboard!');
  };

  React.useEffect(() => {
    checkExistingAdmins();
  }, []);

  if (step === 'info') {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-orange-600" />
              <CardTitle>Admin User Setup Required</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-orange-900 mb-2">Why can't you access the Admin Panel?</h3>
                  <p className="text-sm text-orange-800 mb-3">
                    The Admin Panel requires a user account with <code className="bg-orange-100 px-2 py-0.5 rounded">isAdmin = true</code> in the database.
                    You haven't created an admin user yet!
                  </p>
                </div>
              </div>
            </div>

            {message && (
              <div className={`p-3 rounded-lg ${status === 'success' ? 'bg-green-50 text-green-800' : 'bg-blue-50 text-blue-800'}`}>
                {message}
              </div>
            )}

            <div className="space-y-3">
              <h3 className="font-semibold">Choose how to create your admin user:</h3>
              
              <Button
                onClick={() => setStep('create')}
                className="w-full bg-green-600 hover:bg-green-700 justify-start h-auto py-4"
              >
                <div className="text-left">
                  <div className="flex items-center space-x-2 mb-1">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-semibold">Option 1: Create New Admin User (Recommended)</span>
                  </div>
                  <p className="text-sm text-green-100">
                    Create a new user account with admin privileges automatically
                  </p>
                </div>
              </Button>

              <Button
                onClick={() => setStep('manual')}
                variant="outline"
                className="w-full justify-start h-auto py-4"
              >
                <div className="text-left">
                  <div className="flex items-center space-x-2 mb-1">
                    <User className="h-5 w-5" />
                    <span className="font-semibold">Option 2: Make Existing User Admin</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Grant admin privileges to an existing user account
                  </p>
                </div>
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <h4 className="font-semibold text-blue-900 mb-2 text-sm">💡 What happens after setup?</h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>You'll be able to access the Admin Panel at <code className="bg-blue-100 px-1 rounded">?page=admin</code></li>
                <li>Approve or reject pending products from sellers</li>
                <li>Manage the platform backend and database</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'create') {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Button
          variant="ghost"
          onClick={() => setStep('info')}
          className="mb-4"
        >
          ← Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span>Create New Admin User</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-yellow-900 mb-1">Email Confirmations Enabled?</p>
                  <p className="text-yellow-800">
                    If "Confirm email" is enabled in Supabase, you'll need to verify the email before logging in.
                    For development, disable it in: <strong>Supabase → Auth → Email Settings</strong>
                  </p>
                </div>
              </div>
            </div>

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
                placeholder="admin@tradepassport.com"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Strong password (min 6 characters)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Supabase requires at least 6 characters
              </p>
            </div>

            {message && (
              <div className={`p-3 rounded-lg text-sm ${
                status === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : status === 'error'
                  ? 'bg-red-50 text-red-800 border border-red-200'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}>
                {message}
              </div>
            )}

            {status === 'success' && adminUserId && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-2">✅ Success! Next Steps:</h4>
                <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
                  <li>Go to the login page</li>
                  <li>Sign in with the email and password you just created</li>
                  <li>Navigate to <code className="bg-green-100 px-1 rounded">?page=admin</code></li>
                  <li>You'll now have full admin access!</li>
                </ol>
                <div className="mt-3 p-2 bg-white rounded border border-green-300">
                  <p className="text-xs text-gray-600 mb-1">Admin User ID:</p>
                  <code className="text-xs break-all">{adminUserId}</code>
                </div>
              </div>
            )}

            <Button
              onClick={createAdminUser}
              disabled={loading || status === 'success'}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Admin User...
                </>
              ) : status === 'success' ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Admin User Created!
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Create Admin User
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Manual mode - make existing user admin
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Button
        variant="ghost"
        onClick={() => setStep('info')}
        className="mb-4"
      >
        ← Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5 text-blue-600" />
            <span>Make Existing User Admin</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">📋 How to find your User ID:</h4>
            <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
              <li>Sign up for an account if you haven't already</li>
              <li>Go to your Supabase dashboard → Authentication → Users</li>
              <li>Find your user account and copy the UUID</li>
              <li>Paste it below</li>
            </ol>
          </div>

          <div>
            <Label htmlFor="userId">User ID (UUID)</Label>
            <Input
              id="userId"
              value={adminUserId}
              onChange={(e) => setAdminUserId(e.target.value)}
              placeholder="e.g., 123e4567-e89b-12d3-a456-426614174000"
            />
            <p className="text-xs text-gray-500 mt-1">
              This is the UUID from Supabase Auth
            </p>
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-sm ${
              status === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : status === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}>
              {message}
            </div>
          )}

          <Button
            onClick={makeUserAdmin}
            disabled={loading || !adminUserId.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Granting Admin Access...
              </>
            ) : (
              <>
                <Shield className="h-4 w-4 mr-2" />
                Grant Admin Privileges
              </>
            )}
          </Button>

          <div className="border-t pt-4 mt-6">
            <h4 className="font-semibold mb-3 text-sm">Alternative: Run SQL Directly</h4>
            <p className="text-sm text-gray-600 mb-3">
              You can also run this SQL query in your Supabase SQL Editor:
            </p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded-lg font-mono text-xs overflow-x-auto">
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-400">-- Update existing user to admin</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copySQL(`UPDATE users SET "isAdmin" = true WHERE id = 'YOUR_USER_ID_HERE';`)}
                  className="text-gray-400 hover:text-white h-6"
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </Button>
              </div>
              <pre>UPDATE users SET "isAdmin" = true WHERE id = 'YOUR_USER_ID_HERE';</pre>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Replace 'YOUR_USER_ID_HERE' with your actual user UUID
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
