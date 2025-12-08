import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';

export function EmergencyLoginFix() {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [testEmail, setTestEmail] = useState('');
  const [testPassword, setTestPassword] = useState('');

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  const checkDatabase = async () => {
    setLoading(true);
    setLogs([]);
    
    try {
      addLog('🔍 Checking database structure...');

      // Check if users table exists
      const { data: tables, error: tablesError } = await supabase
        .from('users')
        .select('id')
        .limit(1);

      if (tablesError) {
        addLog(`❌ Users table error: ${tablesError.message}`);
        return;
      }

      addLog('✅ Users table exists');

      // Check current session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        addLog(`✅ Current session: ${session.user.email}`);
        addLog(`   User ID: ${session.user.id}`);

        // Try to fetch user from database
        const { data: dbUser, error: dbError } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (dbError) {
          addLog(`❌ Database user error: ${dbError.message}`);
          addLog(`   Error code: ${dbError.code}`);
          addLog(`   Error details: ${dbError.details}`);
          addLog(`   Error hint: ${dbError.hint}`);
        } else if (dbUser) {
          addLog('✅ User found in database:');
          addLog(`   Email: ${dbUser.email}`);
          addLog(`   ID: ${dbUser.id}`);
          addLog(`   Columns: ${Object.keys(dbUser).join(', ')}`);
        } else {
          addLog('⚠️ User not found in database (need to create)');
        }
      } else {
        addLog('ℹ️ No active session - user not logged in');
      }

      // Check auth users
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        addLog(`✅ Auth user exists: ${authUser.email}`);
      }

    } catch (error: any) {
      addLog(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const attemptLogin = async () => {
    if (!testEmail || !testPassword) {
      toast.error('Please enter email and password');
      return;
    }

    setLoading(true);
    setLogs([]);

    try {
      addLog(`🔐 Attempting login for: ${testEmail}`);

      // Step 1: Auth login
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      });

      if (authError) {
        addLog(`❌ Auth login failed: ${authError.message}`);
        toast.error(`Login failed: ${authError.message}`);
        return;
      }

      addLog('✅ Auth login successful');
      addLog(`   User ID: ${authData.user.id}`);

      // Step 2: Check if user exists in database
      addLog('🔍 Checking database for user record...');
      
      const { data: dbUser, error: dbError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (dbError) {
        if (dbError.code === 'PGRST116') {
          addLog('⚠️ User not found in database - creating...');

          // Step 3: Create user
          const userData = {
            id: authData.user.id,
            auth_id: authData.user.id, // CRITICAL: Set auth_id for RLS policies
            email: testEmail,
            first_name: authData.user.user_metadata?.first_name || 
                       testEmail.split('@')[0],
            last_name: authData.user.user_metadata?.last_name || '',
            is_product_seller: false,
            is_book_seller: false,
            is_admin: false,
          };

          addLog('📝 Creating user with data:');
          addLog(`   ${JSON.stringify(userData, null, 2)}`);

          const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert([userData])
            .select()
            .single();

          if (createError) {
            addLog(`❌ Failed to create user: ${createError.message}`);
            addLog(`   Error code: ${createError.code}`);
            addLog(`   Error details: ${createError.details}`);
            addLog(`   Error hint: ${createError.hint}`);
            toast.error(`Failed to create user: ${createError.message}`);
            return;
          }

          addLog('✅ User created successfully!');
          addLog(`   Data: ${JSON.stringify(newUser, null, 2)}`);
          toast.success('User created! Please refresh the page.');
        } else {
          addLog(`❌ Database error: ${dbError.message}`);
          addLog(`   Error code: ${dbError.code}`);
          toast.error(`Database error: ${dbError.message}`);
          return;
        }
      } else {
        addLog('✅ User found in database');
        addLog(`   Email: ${dbUser.email}`);
        addLog(`   Name: ${dbUser.first_name} ${dbUser.last_name}`);
        toast.success('Login successful! Please refresh the page.');
      }

    } catch (error: any) {
      addLog(`❌ Unexpected error: ${error.message}`);
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const createMissingUsers = async () => {
    setLoading(true);
    setLogs([]);

    try {
      addLog('🔍 Finding auth users without database records...');

      // Get all auth users (we can't query all, so we'll check current session)
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        addLog('⚠️ No active session. Please login first.');
        toast.error('Please login first');
        return;
      }

      addLog(`✅ Checking user: ${session.user.email}`);

      const { data: dbUser, error: dbError } = await supabase
        .from('users')
        .select('id')
        .eq('id', session.user.id)
        .single();

      if (dbError && dbError.code === 'PGRST116') {
        addLog('🆕 Creating missing user record...');

        const userData = {
          id: session.user.id,
          auth_id: session.user.id, // CRITICAL: Set auth_id for RLS policies
          email: session.user.email || '',
          first_name: session.user.user_metadata?.first_name || 
                     session.user.email?.split('@')[0] || 
                     'User',
          last_name: session.user.user_metadata?.last_name || '',
          is_product_seller: false,
          is_book_seller: false,
          is_admin: false,
        };

        const { error: createError } = await supabase
          .from('users')
          .insert([userData]);

        if (createError) {
          addLog(`❌ Failed to create user: ${createError.message}`);
          toast.error(`Failed: ${createError.message}`);
        } else {
          addLog('✅ User created successfully!');
          toast.success('User created! Please refresh the page.');
        }
      } else if (dbUser) {
        addLog('✅ User already exists in database');
        toast.success('User already exists');
      } else if (dbError) {
        addLog(`❌ Error: ${dbError.message}`);
        toast.error(`Error: ${dbError.message}`);
      }

    } catch (error: any) {
      addLog(`❌ Error: ${error.message}`);
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6 py-8">
        <Card className="p-6">
          <h1 className="text-2xl mb-4">🚨 Emergency Login Fix</h1>
          <p className="text-gray-600 mb-6">
            Use this tool to diagnose and fix login issues
          </p>

          <div className="space-y-4">
            <div>
              <h2 className="font-semibold mb-2">1. Check Database Status</h2>
              <Button 
                onClick={checkDatabase}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Checking...' : '🔍 Check Database'}
              </Button>
            </div>

            <div className="border-t pt-4">
              <h2 className="font-semibold mb-2">2. Test Login</h2>
              <div className="space-y-2 mb-3">
                <input
                  type="email"
                  placeholder="Email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={testPassword}
                  onChange={(e) => setTestPassword(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <Button 
                onClick={attemptLogin}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? 'Testing...' : '🔐 Test Login & Auto-Fix'}
              </Button>
            </div>

            <div className="border-t pt-4">
              <h2 className="font-semibold mb-2">3. Create Missing User (if logged in)</h2>
              <Button 
                onClick={createMissingUsers}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {loading ? 'Creating...' : '✨ Create Missing User'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Logs */}
        {logs.length > 0 && (
          <Card className="p-6">
            <h2 className="font-semibold mb-4">📋 Diagnostic Logs</h2>
            <div className="bg-black text-green-400 p-4 rounded font-mono text-sm space-y-1 max-h-96 overflow-y-auto">
              {logs.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          </Card>
        )}

        {/* Instructions */}
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <h2 className="font-semibold mb-2">📖 Instructions</h2>
          <ol className="space-y-2 text-sm">
            <li>1. Click "Check Database" to see current status</li>
            <li>2. Enter your email/password and click "Test Login & Auto-Fix"</li>
            <li>3. Check the logs for any error messages</li>
            <li>4. If successful, refresh the main page and try logging in</li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
