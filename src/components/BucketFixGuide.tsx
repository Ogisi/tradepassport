import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertTriangle, CheckCircle, Copy } from 'lucide-react';

export function BucketFixGuide() {
  const [copied, setCopied] = React.useState(false);

  const sqlFix = `-- Fix MIME type restrictions
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/pdf'
]::text[]
WHERE id = 'verification-documents';

-- Make sure bucket is public
UPDATE storage.buckets 
SET public = true
WHERE id = 'verification-documents';

-- Verify the fix
SELECT 
  id,
  name,
  public,
  allowed_mime_types
FROM storage.buckets
WHERE id = 'verification-documents';`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlFix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-2 border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-900">
          <AlertTriangle className="h-5 w-5" />
          Bucket Issue Detected - Fix Required
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Problem Summary */}
          <div className="p-4 bg-white border-2 border-red-300 rounded-lg">
            <h3 className="font-semibold text-red-900 mb-2">🔴 Problem Identified</h3>
            <p className="text-sm text-red-800 mb-2">
              Your <code className="bg-red-100 px-1 py-0.5 rounded">verification-documents</code> bucket has 
              <strong> MIME type restrictions</strong> that are blocking file access.
            </p>
            <div className="text-xs text-red-700 space-y-1 ml-4">
              <p>✅ Bucket exists in your project</p>
              <p>✅ Files are uploading to database</p>
              <p>❌ HTTP 400 error when viewing (not 404!)</p>
              <p>❌ "MIME type not supported" error</p>
            </div>
          </div>

          {/* Fix Method 1 */}
          <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
            <h3 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Method 1: Using Dashboard (Easiest)
            </h3>
            <ol className="text-sm text-green-800 space-y-2 ml-4 list-decimal">
              <li>Go to <strong>Supabase Dashboard</strong> → <strong>Storage</strong></li>
              <li>Click on <strong>verification-documents</strong> bucket</li>
              <li>Click the <strong>⚙️ Settings icon</strong></li>
              <li>Find <strong>"Allowed MIME types"</strong> section</li>
              <li>Either <strong>remove all entries</strong> or add: image/jpeg, image/png, application/pdf</li>
              <li>Click <strong>Save</strong></li>
            </ol>
          </div>

          {/* Fix Method 2 */}
          <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Method 2: Using SQL (Copy & Paste)
            </h3>
            <p className="text-sm text-blue-800 mb-3">
              Copy this SQL and run it in <strong>Supabase SQL Editor</strong>:
            </p>
            
            <div className="relative">
              <pre className="text-xs bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                {sqlFix}
              </pre>
              <button
                onClick={copyToClipboard}
                className="absolute top-2 right-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-1 text-xs"
              >
                <Copy className="h-3 w-3" />
                {copied ? 'Copied!' : 'Copy SQL'}
              </button>
            </div>
          </div>

          {/* Test Instructions */}
          <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <h3 className="font-semibold text-yellow-900 mb-2">🧪 After Fixing, Test It:</h3>
            <ol className="text-sm text-yellow-800 space-y-1 ml-4 list-decimal">
              <li>Go to <strong>Admin Panel</strong> → <strong>Seller Verification</strong> tab</li>
              <li>Click <strong>"Open in New Tab"</strong> on any document</li>
              <li>Document should now load successfully ✅</li>
            </ol>
          </div>

          {/* Additional Info */}
          <div className="p-3 bg-gray-100 border border-gray-300 rounded-lg">
            <p className="text-xs text-gray-700">
              <strong>💡 Why this happened:</strong> When the bucket was created, Supabase set default 
              MIME type restrictions. Files uploaded successfully but accessing them is blocked by these restrictions.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
