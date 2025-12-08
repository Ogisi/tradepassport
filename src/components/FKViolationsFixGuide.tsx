import { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Copy, Check, Database, Terminal, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function FKViolationsFixGuide({ onPageChange }: { onPageChange: (page: string) => void }) {
  const [copiedQuery, setCopiedQuery] = useState<string | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<'conservative' | 'remove' | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedQuery(id);
    setTimeout(() => setCopiedQuery(null), 2000);
  };

  const diagnosticQuery = `-- Check for foreign key violations
SELECT COUNT(*) as violation_count
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );`;

  const conservativeFix = `-- Set invalid auth_id values to NULL
UPDATE public.users
SET auth_id = NULL
WHERE auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = auth_id
    );`;

  const removeColumnFix = `-- First, backup the data
CREATE TABLE IF NOT EXISTS public.users_auth_id_backup AS
SELECT id, auth_id, email, created_at
FROM public.users
WHERE auth_id IS NOT NULL;

-- Then, drop the column
ALTER TABLE public.users DROP COLUMN IF EXISTS auth_id;`;

  const verificationQuery = `-- Verify the fix worked
SELECT 
    'FK Violations' as check_name,
    CASE 
        WHEN COUNT(*) = 0 THEN '✓ PASSED'
        ELSE '✗ FAILED - ' || COUNT(*) || ' violations remain'
    END as result
FROM public.users u
WHERE u.auth_id IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM public.users u2 WHERE u2.id = u.auth_id
    );`;

  const CopyButton = ({ text, id }: { text: string; id: string }) => (
    <Button
      variant="outline"
      size="sm"
      onClick={() => copyToClipboard(text, id)}
      className="gap-2"
    >
      {copiedQuery === id ? (
        <>
          <Check className="size-4" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="size-4" />
          Copy
        </>
      )}
    </Button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
            <AlertTriangle className="size-8 text-red-600" />
          </div>
          <h1 className="text-red-900">
            Foreign Key Violation Fix Guide
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Your database has foreign key violations on the <code className="px-2 py-1 bg-gray-100 rounded">public.users.auth_id</code> column. 
            This is preventing database operations. Follow this guide to fix it safely.
          </p>
        </div>

        {/* Problem Summary */}
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>Critical Issue Detected</AlertTitle>
          <AlertDescription>
            Some <code>auth_id</code> values reference user IDs that don't exist, violating the foreign key constraint. 
            All UPDATE and INSERT operations on the users table are failing until this is resolved.
          </AlertDescription>
        </Alert>

        {/* Step 1: Diagnose */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-blue-600">
                1
              </div>
              <div>
                <CardTitle>Diagnose the Problem</CardTitle>
                <CardDescription>Run this query in Supabase SQL Editor to check the extent of the issue</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
              <pre>{diagnosticQuery}</pre>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Database className="size-4" />
                Open Supabase Dashboard → SQL Editor → Paste & Run
              </div>
              <CopyButton text={diagnosticQuery} id="diagnostic" />
            </div>
            <Alert>
              <Terminal className="size-4" />
              <AlertDescription>
                If the result is <strong>0</strong>, you don't have this issue. If it's <strong>greater than 0</strong>, continue to Step 2.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Step 2: Choose Strategy */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-blue-600">
                2
              </div>
              <div>
                <CardTitle>Choose Your Fix Strategy</CardTitle>
                <CardDescription>Select the approach that best fits your needs</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {/* Conservative Strategy */}
              <button
                onClick={() => setSelectedStrategy('conservative')}
                className={`p-6 border-2 rounded-lg text-left transition-all ${
                  selectedStrategy === 'conservative'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className={`size-6 mt-1 ${
                    selectedStrategy === 'conservative' ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <div className="space-y-2">
                    <div>
                      <div className="text-green-600">Strategy A</div>
                      <h3 className="text-gray-900">Conservative Fix</h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      Sets invalid <code>auth_id</code> values to NULL. Preserves all data. Recommended for most users.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">Safe</span>
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">Reversible</span>
                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">Quick</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* Remove Column Strategy */}
              <button
                onClick={() => setSelectedStrategy('remove')}
                className={`p-6 border-2 rounded-lg text-left transition-all ${
                  selectedStrategy === 'remove'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <XCircle className={`size-6 mt-1 ${
                    selectedStrategy === 'remove' ? 'text-blue-600' : 'text-gray-400'
                  }`} />
                  <div className="space-y-2">
                    <div>
                      <div className="text-blue-600">Strategy B</div>
                      <h3 className="text-gray-900">Remove Column</h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      Completely removes the <code>auth_id</code> column. Clean slate solution if column is unused.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">Permanent</span>
                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">Clean</span>
                      <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded">Aggressive</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Step 3: Apply Fix */}
        {selectedStrategy && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-blue-600">
                  3
                </div>
                <div>
                  <CardTitle>Apply the Fix</CardTitle>
                  <CardDescription>
                    {selectedStrategy === 'conservative' 
                      ? 'Run this query to set invalid auth_id values to NULL'
                      : 'Run these queries to backup and remove the auth_id column'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{selectedStrategy === 'conservative' ? conservativeFix : removeColumnFix}</pre>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Terminal className="size-4" />
                  Execute in Supabase SQL Editor
                </div>
                <CopyButton 
                  text={selectedStrategy === 'conservative' ? conservativeFix : removeColumnFix} 
                  id="fix" 
                />
              </div>
              {selectedStrategy === 'conservative' && (
                <Alert>
                  <AlertTriangle className="size-4" />
                  <AlertDescription>
                    This will set invalid <code>auth_id</code> references to NULL. Your user data will be preserved.
                  </AlertDescription>
                </Alert>
              )}
              {selectedStrategy === 'remove' && (
                <Alert>
                  <AlertTriangle className="size-4" />
                  <AlertDescription>
                    This will permanently remove the <code>auth_id</code> column. A backup will be created first.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 4: Verify */}
        {selectedStrategy && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-blue-600">
                  4
                </div>
                <div>
                  <CardTitle>Verify the Fix</CardTitle>
                  <CardDescription>Confirm that all foreign key violations are resolved</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{verificationQuery}</pre>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 className="size-4" />
                  Should return "✓ PASSED"
                </div>
                <CopyButton text={verificationQuery} id="verify" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Resources</CardTitle>
            <CardDescription>Complete SQL files and detailed documentation</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="files">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="files">SQL Files</TabsTrigger>
                <TabsTrigger value="docs">Documentation</TabsTrigger>
              </TabsList>
              <TabsContent value="files" className="space-y-3 mt-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-5 text-blue-600" />
                    <div>
                      <div className="text-sm text-gray-900">DIAGNOSE_FK_ISSUES.sql</div>
                      <div className="text-xs text-gray-500">Complete diagnostic queries</div>
                    </div>
                  </div>
                  <code className="text-xs text-gray-600">/supabase/</code>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-5 text-green-600" />
                    <div>
                      <div className="text-sm text-gray-900">FIX_FK_VIOLATIONS.sql</div>
                      <div className="text-xs text-gray-500">Conservative fix with verification</div>
                    </div>
                  </div>
                  <code className="text-xs text-gray-600">/supabase/</code>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-5 text-purple-600" />
                    <div>
                      <div className="text-sm text-gray-900">ALTERNATIVE_FIX_auth_id.sql</div>
                      <div className="text-xs text-gray-500">Alternative strategies and options</div>
                    </div>
                  </div>
                  <code className="text-xs text-gray-600">/supabase/</code>
                </div>
              </TabsContent>
              <TabsContent value="docs" className="mt-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-5 text-orange-600" />
                    <div>
                      <div className="text-sm text-gray-900">FK_VIOLATIONS_FIX_GUIDE.md</div>
                      <div className="text-xs text-gray-500">
                        Complete guide with troubleshooting, rollback procedures, and best practices
                      </div>
                    </div>
                  </div>
                  <code className="text-xs text-gray-600">/</code>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-900">After Fixing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Test User Signup</div>
                  <div className="text-xs text-gray-600">Try creating a new user account</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Test Profile Updates</div>
                  <div className="text-xs text-gray-600">Ensure existing users can update their profiles</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Test Seller Onboarding</div>
                  <div className="text-xs text-gray-600">Verify the seller registration flow works</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Monitor for Errors</div>
                  <div className="text-xs text-gray-600">Check browser console and Supabase logs</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Reference */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-gray-600">What's the problem?</div>
                <div className="text-gray-900">
                  The <code>auth_id</code> column references user IDs that don't exist, violating foreign key constraints.
                </div>
              </div>
              <div>
                <div className="text-gray-600">Why did this happen?</div>
                <div className="text-gray-900">
                  Likely from data migration issues, deleted users, or manual database edits.
                </div>
              </div>
              <div>
                <div className="text-gray-600">Which fix should I use?</div>
                <div className="text-gray-900">
                  <strong>Strategy A (Conservative)</strong> if you're unsure. <strong>Strategy B (Remove)</strong> if you've confirmed auth_id is unused.
                </div>
              </div>
              <div>
                <div className="text-gray-600">Is it safe?</div>
                <div className="text-gray-900">
                  Both strategies are safe. Strategy A preserves all data. Strategy B creates a backup before removing.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}