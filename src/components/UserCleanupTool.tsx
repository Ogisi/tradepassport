import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Trash2, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

/**
 * User Cleanup Tool - Development Only
 * 
 * This component helps clean up legacy user accounts during development.
 * ⚠️ WARNING: This should NOT be included in production builds!
 */

interface UserStats {
  totalAuthUsers: number;
  totalDbUsers: number;
  orphanedAuthUsers: number;
  orphanedDbUsers: number;
  usersWithIssues: number;
}

export function UserCleanupTool() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [showConfirm, setShowConfirm] = useState(false);

  // Check database health
  const checkDatabaseHealth = async () => {
    setLoading(true);
    try {
      // Get auth users count
      const { count: authCount, error: authError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (authError) throw authError;

      // Get all users with their data
      const { data: allUsers, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      setUsers(allUsers || []);

      // Calculate stats
      const usersWithIssues = (allUsers || []).filter(u => 
        !u.first_name || 
        !u.last_name || 
        u.isProductSeller === null || 
        u.isBookSeller === null ||
        u.isAdmin === null
      ).length;

      setStats({
        totalAuthUsers: authCount || 0,
        totalDbUsers: (allUsers || []).length,
        orphanedAuthUsers: 0, // Can't easily check from client
        orphanedDbUsers: 0,
        usersWithIssues
      });

      toast.success('Database health check complete');
    } catch (error: any) {
      console.error('Health check error:', error);
      toast.error('Failed to check database health');
    } finally {
      setLoading(false);
    }
  };

  // Delete all users
  const deleteAllUsers = async () => {
    setLoading(true);
    try {
      // This requires admin privileges or RLS policy adjustments
      const { error } = await supabase.rpc('delete_all_users');

      if (error) {
        // Fallback: Use SQL editor in Supabase Dashboard
        console.error('Cannot delete from client:', error);
        toast.error('Please use SQL Editor in Supabase Dashboard to delete users');
        toast.info('See CLEAN_LEGACY_ACCOUNTS.md for SQL commands');
        return;
      }

      toast.success('All users deleted successfully');
      await checkDatabaseHealth();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error('Failed to delete users - use Supabase SQL Editor instead');
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Development Tool Only!</strong> This component is for development use only. 
          Remove it before deploying to production.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>User Database Cleanup Tool</CardTitle>
          <CardDescription>
            Check database health and clean up legacy user accounts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={checkDatabaseHealth}
            disabled={loading}
            className="w-full"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Check Database Health
          </Button>

          {stats && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalDbUsers}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Users with Issues</p>
                <p className="text-2xl font-bold text-orange-600">{stats.usersWithIssues}</p>
              </div>
            </div>
          )}

          {users.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">All Users:</h3>
              <div className="max-h-64 overflow-y-auto border rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left">Email</th>
                      <th className="px-4 py-2 text-left">Name</th>
                      <th className="px-4 py-2 text-left">Roles</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-t">
                        <td className="px-4 py-2">{user.email}</td>
                        <td className="px-4 py-2">
                          {user.first_name || '❌'} {user.last_name || '❌'}
                        </td>
                        <td className="px-4 py-2 text-xs">
                          {user.isAdmin && <span className="bg-red-100 text-red-800 px-2 py-1 rounded mr-1">Admin</span>}
                          {user.isProductSeller && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded mr-1">Seller</span>}
                          {user.isBookSeller && <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">Publisher</span>}
                        </td>
                        <td className="px-4 py-2">
                          {user.first_name && user.last_name && 
                           user.isProductSeller !== null && 
                           user.isBookSeller !== null &&
                           user.isAdmin !== null ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Alert>
            <AlertDescription className="text-sm">
              <strong>To clean up users:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>Go to your Supabase Dashboard</li>
                <li>Click "SQL Editor" in the left sidebar</li>
                <li>Open CLEAN_LEGACY_ACCOUNTS.md for SQL commands</li>
                <li>Run the cleanup script of your choice</li>
              </ol>
            </AlertDescription>
          </Alert>

          <div className="pt-4 border-t space-y-2">
            <p className="text-sm text-gray-600">
              Client-side user deletion is restricted for security. Use Supabase SQL Editor instead.
            </p>
            
            <Button
              variant="outline"
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="w-full"
            >
              Open Supabase Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick SQL Snippets */}
      <Card>
        <CardHeader>
          <CardTitle>Quick SQL Commands</CardTitle>
          <CardDescription>
            Copy these commands to use in Supabase SQL Editor
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-semibold mb-2">Delete ALL users (fresh start):</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              DELETE FROM auth.users;
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Delete specific user by email:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              DELETE FROM auth.users WHERE email = 'user@example.com';
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Count users:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              SELECT COUNT(*) FROM auth.users;
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">List all users:</p>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs overflow-x-auto">
              SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC;
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documentation Link */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <p className="text-sm">
            📖 For complete cleanup instructions, see <strong>CLEAN_LEGACY_ACCOUNTS.md</strong>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
