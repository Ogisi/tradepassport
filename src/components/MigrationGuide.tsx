import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle2, Copy, Database, FileCode, AlertCircle, ExternalLink } from 'lucide-react';

export function MigrationGuide() {
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const copyToClipboard = (text: string, step: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  const sqlFilePath = '/supabase/FRESH_MIGRATION_LAUNCH_READY.sql';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-3xl sm:text-4xl text-gray-900">Database Migration Required</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your database needs a fresh migration to fix authentication issues and remove placeholder data.
          </p>
        </div>

        {/* Current Issues */}
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Current Issues
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-start gap-2 text-red-700">
              <span className="text-red-500 mt-1">❌</span>
              <span>"Database error saving new user" when signing up</span>
            </div>
            <div className="flex items-start gap-2 text-red-700">
              <span className="text-red-500 mt-1">❌</span>
              <span>Authentication not working properly</span>
            </div>
            <div className="flex items-start gap-2 text-red-700">
              <span className="text-red-500 mt-1">❌</span>
              <span>Demo/placeholder data in database</span>
            </div>
          </CardContent>
        </Card>

        {/* Solution Steps */}
        <Card className="border-green-200 bg-white">
          <CardHeader>
            <CardTitle className="text-green-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Quick Fix (3 Steps - 2 Minutes)
            </CardTitle>
            <CardDescription>
              Follow these steps to completely fix your database
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Step 1 */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-600 text-white flex-shrink-0">
                  1
                </div>
                <h3 className="text-lg">Open Supabase SQL Editor</h3>
              </div>
              <div className="ml-11 space-y-2">
                <p className="text-sm text-gray-600">
                  Go to your Supabase project dashboard and open the SQL Editor
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
                  className="gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Supabase Dashboard
                </Button>
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-600 text-white flex-shrink-0">
                  2
                </div>
                <h3 className="text-lg">Copy Migration SQL</h3>
              </div>
              <div className="ml-11 space-y-2">
                <p className="text-sm text-gray-600">
                  Copy the migration file path below and paste it into your code editor
                </p>
                <div className="relative">
                  <code className="block p-4 bg-gray-900 text-green-400 rounded-md text-sm font-mono overflow-x-auto">
                    {sqlFilePath}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(sqlFilePath, 2)}
                  >
                    {copiedStep === 2 ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <Alert className="bg-blue-50 border-blue-200">
                  <Database className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm text-blue-900">
                    <strong>Instructions:</strong>
                    <ol className="list-decimal ml-4 mt-2 space-y-1">
                      <li>Open the file: <code className="bg-blue-100 px-1 rounded">{sqlFilePath}</code></li>
                      <li>Select all content (Ctrl+A / Cmd+A)</li>
                      <li>Copy it (Ctrl+C / Cmd+C)</li>
                      <li>Paste into Supabase SQL Editor</li>
                    </ol>
                  </AlertDescription>
                </Alert>
              </div>
            </div>

            {/* Step 3 */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-600 text-white flex-shrink-0">
                  3
                </div>
                <h3 className="text-lg">Run Migration & Test</h3>
              </div>
              <div className="ml-11 space-y-2">
                <p className="text-sm text-gray-600">
                  Click "RUN" in Supabase, wait for completion, then test signup
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>You should see: "🎉 MIGRATION COMPLETE - LAUNCH READY!"</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>Go to login page and try signing up</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>Authentication will work!</span>
                  </div>
                </div>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* What This Fixes */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">What This Migration Does</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Deletes all old broken accounts</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Creates fresh database schema from scratch</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Fixes trigger with SECURITY DEFINER (critical!)</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Adds proper RLS security policies</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Removes ALL demo/placeholder data</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Creates 11 tables + 6 product categories</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-blue-900">Makes database production-ready</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCode className="w-5 h-5" />
              Additional Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid gap-2">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm">Detailed Instructions</p>
                  <p className="text-xs text-gray-500">/LAUNCH_READY_INSTRUCTIONS.md</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard('/LAUNCH_READY_INSTRUCTIONS.md', 4)}
                >
                  {copiedStep === 4 ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm">Verification Script</p>
                  <p className="text-xs text-gray-500">/supabase/VERIFY_EVERYTHING_WORKS.sql</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard('/supabase/VERIFY_EVERYTHING_WORKS.sql', 5)}
                >
                  {copiedStep === 5 ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm">Quick Guide</p>
                  <p className="text-xs text-gray-500">/START_HERE.md</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard('/START_HERE.md', 6)}
                >
                  {copiedStep === 6 ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-900">
            <strong>Important:</strong> This migration will delete all existing accounts and data. 
            This is intentional to give you a clean, working database for launch.
          </AlertDescription>
        </Alert>

      </div>
    </div>
  );
}
