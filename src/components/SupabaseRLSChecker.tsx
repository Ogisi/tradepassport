import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, XCircle, AlertTriangle, Database } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

export function SupabaseRLSChecker() {
  const { user } = useAuth();
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const checkRLS = async () => {
    setChecking(true);
    const checks: any[] = [];

    try {
      const { supabase } = await import('../lib/supabaseClient');

      // Check 1: Can we insert to seller_verification_documents?
      console.log('🔍 Checking RLS policy for seller_verification_documents INSERT...');
      const testDoc = {
        user_id: user?.id,
        document_type: 'test',
        document_url: 'https://example.com/test.jpg',
        status: 'pending',
        uploaded_at: new Date().toISOString()
      };

      const { data: insertData, error: insertError } = await supabase
        .from('seller_verification_documents')
        .insert(testDoc)
        .select();

      if (insertError) {
        checks.push({
          name: 'Insert to seller_verification_documents',
          status: 'error',
          message: `Failed: ${insertError.message}`,
          details: insertError.message.includes('row-level security') 
            ? 'RLS policy blocks INSERT. You need to add an INSERT policy.' 
            : insertError.message
        });
      } else {
        checks.push({
          name: 'Insert to seller_verification_documents',
          status: 'success',
          message: 'Successfully inserted test document',
          details: 'RLS INSERT policy is working correctly!'
        });

        // Clean up test document
        if (insertData && insertData.length > 0) {
          await supabase
            .from('seller_verification_documents')
            .delete()
            .eq('id', insertData[0].id);
        }
      }

      // Check 2: Can we read from seller_verification_documents?
      console.log('🔍 Checking RLS policy for seller_verification_documents SELECT...');
      const { data: selectData, error: selectError } = await supabase
        .from('seller_verification_documents')
        .select('*')
        .limit(1);

      if (selectError) {
        checks.push({
          name: 'Select from seller_verification_documents',
          status: 'error',
          message: `Failed: ${selectError.message}`,
          details: selectError.message.includes('row-level security') 
            ? 'RLS policy blocks SELECT. You need to add a SELECT policy.' 
            : selectError.message
        });
      } else {
        checks.push({
          name: 'Select from seller_verification_documents',
          status: 'success',
          message: 'Successfully queried documents',
          details: `Found ${selectData?.length || 0} document(s). RLS SELECT policy is working!`
        });
      }

      // Check 3: Can we insert/update seller_profiles?
      console.log('🔍 Checking RLS policy for seller_profiles...');
      const { data: profileData, error: profileError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (profileError) {
        checks.push({
          name: 'Access seller_profiles',
          status: 'error',
          message: `Failed: ${profileError.message}`,
          details: profileError.message
        });
      } else {
        checks.push({
          name: 'Access seller_profiles',
          status: 'success',
          message: 'Successfully accessed seller profile',
          details: profileData ? 'Profile exists' : 'No profile yet (normal for new sellers)'
        });
      }

    } catch (error) {
      checks.push({
        name: 'RLS Check',
        status: 'error',
        message: 'Unexpected error during check',
        details: error instanceof Error ? error.message : String(error)
      });
    }

    setResults(checks);
    setChecking(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Supabase RLS Policy Checker</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          This tool checks if your Supabase Row Level Security (RLS) policies are properly configured
          for verification document uploads.
        </p>

        <Button
          onClick={checkRLS}
          disabled={checking}
          className="w-full"
        >
          {checking ? 'Checking...' : 'Run RLS Policy Check'}
        </Button>

        {results.length > 0 && (
          <div className="space-y-3 mt-4">
            {results.map((check, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  check.status === 'success'
                    ? 'bg-green-50 border-green-500'
                    : 'bg-red-50 border-red-500'
                }`}
              >
                <div className="flex items-start space-x-3">
                  {check.status === 'success' ? (
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-1">{check.name}</h4>
                    <p className="text-sm mb-1">{check.message}</p>
                    <p className="text-xs text-gray-600">{check.details}</p>
                  </div>
                </div>
              </div>
            ))}

            {results.some(r => r.status === 'error') && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-2">Action Required</h4>
                    <p className="text-sm mb-2">
                      Some RLS policies are not configured correctly. Please:
                    </p>
                    <ol className="text-xs space-y-1 list-decimal list-inside">
                      <li>Check the <code className="bg-yellow-100 px-1 rounded">SUPABASE_RLS_SETUP.md</code> file</li>
                      <li>Go to your Supabase Dashboard → Authentication → Policies</li>
                      <li>Add the required RLS policies for the tables mentioned above</li>
                      <li>Run this check again to verify</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
