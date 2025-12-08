import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Users,
  Database,
  Search,
  Trash2,
  UserPlus,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

/**
 * Signup/Login Fixer Tool
 * Fixes the "user data not found" issue when logging in
 */

interface AuthUser {
  id: string;
  email: string;
  created_at: string;
}

interface DatabaseUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  isProductSeller?: boolean;
  isBookSeller?: boolean;
  isAdmin?: boolean;
}

interface MissingUser {
  auth: AuthUser;
  inDatabase: boolean;
}

export function SignupLoginFixer({ onPageChange }: { onPageChange: (page: string) => void }) {
  const [loading, setLoading] = useState(false);
  const [authUsers, setAuthUsers] = useState<AuthUser[]>([]);
  const [dbUsers, setDbUsers] = useState<DatabaseUser[]>([]);
  const [missingUsers, setMissingUsers] = useState<MissingUser[]>([]);
  const [testEmail, setTestEmail] = useState('');
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Get all auth users (admin only)
      const { data: { users: authUsersList }, error: authError } = await supabase.auth.admin.listUsers();
      
      if (!authError && authUsersList) {
        setAuthUsers(authUsersList as AuthUser[]);
      }

      // Get all database users
      const { data: dbUsersList, error: dbError } = await supabase
        .from('users')
        .select('*');

      if (!dbError && dbUsersList) {
        setDbUsers(dbUsersList);
      }

      // Find users in auth but not in database
      if (authUsersList && dbUsersList) {
        const missing = authUsersList
          .filter(authUser => !dbUsersList.find(dbUser => dbUser.id === authUser.id))
          .map(authUser => ({
            auth: authUser,
            inDatabase: false,
          }));
        
        setMissingUsers(missing);
      }

    } catch (error: any) {
      console.error('Error loading data:', error);
      toast.error(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const checkEmailExists = async (email: string) => {
    if (!email) {
      toast.error('Please enter an email');
      return;
    }

    setLoading(true);
    setTestResult(null);

    try {
      // Check auth
      const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers();
      const authUser = authUsers?.find(u => u.email === email);

      // Check database
      const { data: dbUser, error: dbError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      const result = {
        email,
        inAuth: !!authUser,
        inDatabase: !!dbUser && !dbError,
        authUser,
        dbUser,
        canLogin: !!authUser && !!dbUser && !dbError,
        problem: !authUser ? 'Not registered in auth' : 
                 (!dbUser || dbError) ? 'Not in database - LOGIN WILL FAIL' : 
                 'OK',
      };

      setTestResult(result);

      if (result.canLogin) {
        toast.success('✅ User can login successfully');
      } else {
        toast.error(`❌ ${result.problem}`);
      }

    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }

    setLoading(false);
  };

  const createMissingDatabaseRecords = async () => {
    if (missingUsers.length === 0) {
      toast.info('No missing users to fix');
      return;
    }

    setLoading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const missing of missingUsers) {
        try {
          const { error } = await supabase
            .from('users')
            .insert([{
              id: missing.auth.id,
              email: missing.auth.email,
              first_name: missing.auth.email?.split('@')[0] || 'User',
              last_name: '',
              isProductSeller: false,
              isBookSeller: false,
              isAdmin: false,
            }]);

          if (error) {
            console.error(`Error creating user ${missing.auth.email}:`, error);
            errorCount++;
          } else {
            successCount++;
          }
        } catch (err) {
          errorCount++;
        }
      }

      toast.success(`✅ Created ${successCount} users, ${errorCount} errors`);
      await loadData(); // Reload data

    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }

    setLoading(false);
  };

  const fixAllUsers = async () => {
    setLoading(true);
    
    try {
      // Step 1: Get all auth users
      const { data: { users: authUsersList }, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError || !authUsersList) {
        toast.error('Cannot access auth users. You need admin privileges.');
        setLoading(false);
        return;
      }

      let fixed = 0;
      let errors = 0;

      // Step 2: For each auth user, ensure they exist in database
      for (const authUser of authUsersList) {
        try {
          // Check if user exists in database
          const { data: existingUser, error: checkError } = await supabase
            .from('users')
            .select('id')
            .eq('id', authUser.id)
            .single();

          if (checkError && checkError.code === 'PGRST116') {
            // User doesn't exist, create them
            const { error: insertError } = await supabase
              .from('users')
              .insert([{
                id: authUser.id,
                email: authUser.email || '',
                first_name: authUser.email?.split('@')[0] || 'User',
                last_name: '',
                isProductSeller: false,
                isBookSeller: false,
                isAdmin: false,
              }]);

            if (insertError) {
              console.error(`Error creating ${authUser.email}:`, insertError);
              errors++;
            } else {
              console.log(`✅ Created database record for ${authUser.email}`);
              fixed++;
            }
          }
        } catch (err: any) {
          console.error(`Error processing ${authUser.email}:`, err);
          errors++;
        }
      }

      if (fixed > 0) {
        toast.success(`✅ Fixed ${fixed} users! ${errors > 0 ? `(${errors} errors)` : ''}`);
      } else {
        toast.info('All users already have database records');
      }

      await loadData();

    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }

    setLoading(false);
  };

  const deleteAuthUser = async (userId: string, email: string) => {
    if (!confirm(`Delete auth user ${email}? This cannot be undone!`)) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.admin.deleteUser(userId);
      
      if (error) {
        toast.error(`Error: ${error.message}`);
      } else {
        toast.success(`Deleted ${email}`);
        await loadData();
      }
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const runDiagnostics = async () => {
    setLoading(true);
    
    try {
      const diagnostics: any = {
        timestamp: new Date().toISOString(),
        checks: [],
      };

      // Check 1: Can we access auth users?
      try {
        const { data, error } = await supabase.auth.admin.listUsers();
        diagnostics.checks.push({
          name: 'Auth Access',
          status: error ? 'fail' : 'pass',
          message: error ? error.message : `Can access auth users (${data?.users?.length || 0} users)`,
        });
      } catch (err: any) {
        diagnostics.checks.push({
          name: 'Auth Access',
          status: 'fail',
          message: err.message,
        });
      }

      // Check 2: Can we access users table?
      try {
        const { data, error } = await supabase.from('users').select('count');
        diagnostics.checks.push({
          name: 'Database Access',
          status: error ? 'fail' : 'pass',
          message: error ? error.message : 'Can access users table',
        });
      } catch (err: any) {
        diagnostics.checks.push({
          name: 'Database Access',
          status: 'fail',
          message: err.message,
        });
      }

      // Check 3: Are there orphaned auth users?
      const { data: { users: authUsersList } } = await supabase.auth.admin.listUsers();
      const { data: dbUsersList } = await supabase.from('users').select('id');
      
      const orphaned = authUsersList?.filter(
        authUser => !dbUsersList?.find(dbUser => dbUser.id === authUser.id)
      ) || [];

      diagnostics.checks.push({
        name: 'Orphaned Users',
        status: orphaned.length > 0 ? 'warning' : 'pass',
        message: orphaned.length > 0 
          ? `${orphaned.length} users in auth but not in database - LOGIN WILL FAIL for these users`
          : 'No orphaned users',
        details: orphaned.map(u => u.email),
      });

      console.log('Diagnostics:', diagnostics);
      toast.success('Diagnostics complete - check console');

    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }

    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">🔧 Signup/Login Fixer</h1>
          <p className="text-gray-600 mt-1">Fix "user data not found" errors</p>
        </div>
        <Button onClick={() => onPageChange('home')} variant="outline">
          Back to Home
        </Button>
      </div>

      {/* Problem Explanation */}
      <Alert className="border-red-500 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>The Problem:</strong> Users are created in Supabase Auth but NOT in the users database table.
          When they try to login, auth works but fetching user data fails with "user data not found".
          <br /><br />
          <strong>The Fix:</strong> Create missing database records for all auth users.
        </AlertDescription>
      </Alert>

      {/* Quick Actions */}
      <Card className="border-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Quick Fix (Recommended)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            This will check all users in auth and create missing database records automatically.
          </p>
          <Button 
            onClick={fixAllUsers}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700"
            size="lg"
          >
            <UserPlus className="h-5 w-5 mr-2" />
            {loading ? 'Fixing...' : '✨ Fix All Users Now'}
          </Button>
        </CardContent>
      </Card>

      {/* Test Email */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Test Specific Email
          </CardTitle>
          <CardDescription>Check if a specific email can login</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="user@example.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkEmailExists(testEmail)}
            />
            <Button onClick={() => checkEmailExists(testEmail)} disabled={loading}>
              Check
            </Button>
          </div>

          {testResult && (
            <div className={`border rounded-lg p-4 ${
              testResult.canLogin ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
            }`}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Email:</span>
                  <span>{testResult.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">In Auth:</span>
                  <Badge variant={testResult.inAuth ? 'default' : 'destructive'}>
                    {testResult.inAuth ? 'YES ✅' : 'NO ❌'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">In Database:</span>
                  <Badge variant={testResult.inDatabase ? 'default' : 'destructive'}>
                    {testResult.inDatabase ? 'YES ✅' : 'NO ❌'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Can Login:</span>
                  <Badge variant={testResult.canLogin ? 'default' : 'destructive'}>
                    {testResult.canLogin ? 'YES ✅' : 'NO ❌'}
                  </Badge>
                </div>
                {!testResult.canLogin && (
                  <Alert className="mt-4 border-red-300 bg-red-50">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Problem:</strong> {testResult.problem}
                      <br />
                      <strong>Fix:</strong> Click "Fix All Users Now" above
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Auth Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{authUsers.length}</div>
            <p className="text-xs text-gray-600">Users in Supabase Auth</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Database Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{dbUsers.length}</div>
            <p className="text-xs text-gray-600">Users in database table</p>
          </CardContent>
        </Card>

        <Card className={missingUsers.length > 0 ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}>
          <CardHeader>
            <CardTitle className="text-sm">Missing Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${missingUsers.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {missingUsers.length}
            </div>
            <p className="text-xs text-gray-600">
              {missingUsers.length > 0 ? 'WILL FAIL LOGIN ❌' : 'All users OK ✅'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Missing Users List */}
      {missingUsers.length > 0 && (
        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Users That Can't Login ({missingUsers.length})
            </CardTitle>
            <CardDescription>
              These users are in auth but not in database - login will fail
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {missingUsers.map((missing, idx) => (
                <div key={idx} className="flex items-center justify-between border rounded p-3 bg-white">
                  <div>
                    <div className="font-semibold">{missing.auth.email}</div>
                    <div className="text-xs text-gray-600">
                      Auth ID: {missing.auth.id}
                    </div>
                  </div>
                  <Badge variant="destructive">Missing in DB</Badge>
                </div>
              ))}
            </div>
            <Button
              onClick={createMissingDatabaseRecords}
              disabled={loading}
              className="w-full mt-4 bg-red-600 hover:bg-red-700"
            >
              Create Database Records for These Users
            </Button>
          </CardContent>
        </Card>
      )}

      {/* All Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Users
          </CardTitle>
          <CardDescription>
            <Button onClick={loadData} variant="outline" size="sm" className="mt-2">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {authUsers.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No users found</p>
          ) : (
            <div className="space-y-2">
              {authUsers.map((authUser) => {
                const dbUser = dbUsers.find(u => u.id === authUser.id);
                const hasDbRecord = !!dbUser;

                return (
                  <div key={authUser.id} className={`border rounded p-3 ${
                    hasDbRecord ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-semibold">{authUser.email}</div>
                        <div className="text-xs text-gray-600">
                          Auth ID: {authUser.id}
                        </div>
                        {dbUser && (
                          <div className="text-xs text-gray-600">
                            DB: {dbUser.first_name} {dbUser.last_name}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={hasDbRecord ? 'default' : 'destructive'}>
                          {hasDbRecord ? 'Can Login ✅' : 'Cannot Login ❌'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Diagnostics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Run Diagnostics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={runDiagnostics} disabled={loading} variant="outline" className="w-full">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Run Full Diagnostics
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
