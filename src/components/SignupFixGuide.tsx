import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { AlertCircle, CheckCircle, FileText, Terminal, Database, Zap } from 'lucide-react';

interface SignupFixGuideProps {
  onPageChange: (page: string) => void;
}

export function SignupFixGuide({ onPageChange }: SignupFixGuideProps) {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <AlertCircle className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Signup Fix Guide
          </h1>
          <p className="text-gray-600">
            Complete solution to fix signup issues in TradePassport
          </p>
        </div>

        {/* Quick Fix Card */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-900">
              <Zap className="h-6 w-6 mr-2" />
              ⚡ Quick Fix (2 Minutes)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-3">Follow These Steps:</h3>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">1.</span>
                    <span>Open your <strong>Supabase Dashboard</strong> → SQL Editor</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">2.</span>
                    <span>Open file: <code className="bg-gray-100 px-2 py-1 rounded">/supabase/COMPREHENSIVE_SIGNUP_FIX.sql</code></span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">3.</span>
                    <span>Copy ALL contents and paste into SQL Editor</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">4.</span>
                    <span>Click <strong>Run</strong> and wait for success message</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold text-blue-600 mr-2">5.</span>
                    <span>Test signup - it should work! 🎉</span>
                  </li>
                </ol>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => onPageChange('signup-diagnostic')}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  <Terminal className="h-4 w-4 mr-2" />
                  Run Diagnostic
                </Button>
                <Button
                  onClick={() => onPageChange('login')}
                  variant="outline"
                  className="flex-1"
                >
                  Try Signup
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* The Problem */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-6 w-6 mr-2 text-red-600" />
              What's Wrong?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-700">
              <p>
                Your database is missing a <strong>critical INSERT policy</strong> that allows new users to create their own user record.
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="font-semibold text-red-900 mb-2">Common Error Messages:</p>
                <ul className="space-y-1 text-red-800">
                  <li>❌ "Setup not complete"</li>
                  <li>❌ "Permission denied for table users"</li>
                  <li>❌ "New row violates row-level security policy"</li>
                  <li>❌ "Failed to create user profile"</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What Gets Fixed */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-6 w-6 mr-2 text-green-600" />
              What Gets Fixed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">INSERT Policy Added</p>
                  <p className="text-sm text-green-700">Users can now create their own record</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Auto-Creation Trigger</p>
                  <p className="text-sm text-green-700">Automatically creates user records on signup</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">RLS Policies Fixed</p>
                  <p className="text-sm text-green-700">Simplified to avoid circular references</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Orphaned Users Synced</p>
                  <p className="text-sm text-green-700">Creates records for existing auth users</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documentation */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-6 w-6 mr-2 text-gray-600" />
              Documentation Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-semibold">FIX_SIGNUP_NOW.md</p>
                  <p className="text-gray-600">Quick 2-minute fix guide</p>
                </div>
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-semibold">SIGNUP_ISSUE_SOLVED.md</p>
                  <p className="text-gray-600">Complete technical documentation</p>
                </div>
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-semibold">SIGNUP_FIXED.md</p>
                  <p className="text-gray-600">Detailed fix explanation</p>
                </div>
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div>
                  <p className="font-semibold text-blue-900">COMPREHENSIVE_SIGNUP_FIX.sql</p>
                  <p className="text-blue-700">The actual fix script to run</p>
                </div>
                <Database className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Testing */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Testing After Fix</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-4 bg-gray-50 rounded-lg border">
                <h4 className="font-semibold mb-2">Method 1: Use Diagnostic Tool</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Run automated tests to verify the fix was applied correctly
                </p>
                <Button
                  onClick={() => onPageChange('signup-diagnostic')}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Terminal className="h-4 w-4 mr-2" />
                  Run Diagnostic
                </Button>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border">
                <h4 className="font-semibold mb-2">Method 2: Manual Testing</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Try creating a new account to verify signup works
                </p>
                <Button
                  onClick={() => onPageChange('login')}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  Try Signup
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success Criteria */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-6 w-6 mr-2 text-green-600" />
              Success Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Can create new accounts without errors</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>User records appear in database immediately</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Login works after signup</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>No "setup not complete" errors</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Diagnostic shows "User FOUND in database"</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back Button */}
        <div className="text-center mt-8">
          <Button
            variant="ghost"
            onClick={() => onPageChange('home')}
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
