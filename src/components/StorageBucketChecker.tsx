import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface CheckResult {
  name: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export function StorageBucketChecker() {
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<CheckResult[]>([]);

  const checkStorageBuckets = async () => {
    setChecking(true);
    setResults([]);
    const checks: CheckResult[] = [];

    try {
      const { supabase } = await import('../lib/supabaseClient');

      console.log('🔍 Starting Storage Bucket Diagnostics...');

      // Check 1: List all buckets
      console.log('📦 Checking available buckets...');
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();

      if (bucketsError) {
        checks.push({
          name: 'List Storage Buckets',
          status: 'error',
          message: `Failed to list buckets: ${bucketsError.message}`,
          details: 'Check Supabase connection and permissions'
        });
      } else {
        const bucketNames = buckets.map(b => b.name).join(', ');
        checks.push({
          name: 'List Storage Buckets',
          status: 'success',
          message: `Found ${buckets.length} bucket(s)`,
          details: `Buckets: ${bucketNames}`
        });

        // Check if verification-documents bucket exists
        const verificationBucket = buckets.find(b => b.name === 'verification-documents');
        if (verificationBucket) {
          checks.push({
            name: 'verification-documents Bucket',
            status: 'success',
            message: 'Bucket exists',
            details: `Public: ${verificationBucket.public}, Created: ${new Date(verificationBucket.created_at).toLocaleString()}`
          });

          // Try to list files in the bucket
          const { data: files, error: filesError } = await supabase.storage
            .from('verification-documents')
            .list();

          if (filesError) {
            checks.push({
              name: 'List Files in verification-documents',
              status: 'error',
              message: `Cannot list files: ${filesError.message}`,
              details: 'Check storage policies'
            });
          } else {
            checks.push({
              name: 'List Files in verification-documents',
              status: 'success',
              message: `Can access bucket`,
              details: `Found ${files.length} item(s) in root`
            });
          }
        } else {
          checks.push({
            name: 'verification-documents Bucket',
            status: 'error',
            message: 'Bucket does NOT exist!',
            details: 'Run: INSERT INTO storage.buckets (id, name, public) VALUES (\'verification-documents\', \'verification-documents\', true);'
          });
        }
      }

      // Check 2: Test upload to verification-documents
      console.log('📤 Testing file upload...');
      const testFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const testPath = `test-${Date.now()}.txt`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('verification-documents')
        .upload(testPath, testFile);

      if (uploadError) {
        checks.push({
          name: 'Test File Upload',
          status: 'error',
          message: `Upload failed: ${uploadError.message}`,
          details: uploadError.message.includes('Bucket not found') 
            ? 'The bucket exists in database but Storage API cannot find it. Check Supabase project connection.'
            : 'Check storage policies or bucket configuration'
        });
      } else {
        checks.push({
          name: 'Test File Upload',
          status: 'success',
          message: 'Successfully uploaded test file',
          details: `Path: ${uploadData.path}`
        });

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('verification-documents')
          .getPublicUrl(testPath);

        checks.push({
          name: 'Get Public URL',
          status: 'success',
          message: 'Generated public URL',
          details: urlData.publicUrl
        });

        // Test if URL is accessible
        try {
          const response = await fetch(urlData.publicUrl, { method: 'HEAD' });
          if (response.ok) {
            checks.push({
              name: 'Test URL Access',
              status: 'success',
              message: 'URL is accessible',
              details: `HTTP ${response.status} - File can be downloaded`
            });
          } else {
            checks.push({
              name: 'Test URL Access',
              status: 'error',
              message: `URL returned HTTP ${response.status}`,
              details: response.status === 404 ? 'File not found at URL' : 'Check bucket public settings'
            });
          }
        } catch (fetchError: any) {
          checks.push({
            name: 'Test URL Access',
            status: 'warning',
            message: 'Could not test URL',
            details: fetchError.message
          });
        }

        // Clean up test file
        await supabase.storage
          .from('verification-documents')
          .remove([testPath]);
      }

      // Check 3: Query actual verification documents from database
      console.log('🔍 Checking saved verification documents...');
      const { data: docs, error: docsError } = await supabase
        .from('seller_verification_documents')
        .select('id, document_url, storage_path, document_type, uploaded_at')
        .order('uploaded_at', { ascending: false })
        .limit(5);

      if (docsError) {
        checks.push({
          name: 'Query Verification Documents',
          status: 'error',
          message: `Database query failed: ${docsError.message}`,
          details: 'Check if table exists and RLS policies are set'
        });
      } else {
        checks.push({
          name: 'Query Verification Documents',
          status: 'success',
          message: `Found ${docs.length} document(s)`,
          details: docs.length > 0 
            ? `Latest: ${docs[0].document_type} uploaded ${new Date(docs[0].uploaded_at).toLocaleString()}`
            : 'No documents uploaded yet'
        });

        // Check if URLs are valid
        if (docs.length > 0) {
          const firstDoc = docs[0];
          console.log('Sample document URL:', firstDoc.document_url);
          console.log('Sample storage path:', firstDoc.storage_path);

          // Verify URL format
          if (firstDoc.document_url && firstDoc.document_url.includes('verification-documents')) {
            checks.push({
              name: 'Document URL Format',
              status: 'success',
              message: 'URL includes bucket name',
              details: `Sample: ${firstDoc.document_url.substring(0, 100)}...`
            });
          } else {
            checks.push({
              name: 'Document URL Format',
              status: 'warning',
              message: 'URL format looks unusual',
              details: `URL: ${firstDoc.document_url}`
            });
          }

          // Test actual document URL
          if (firstDoc.document_url) {
            try {
              const response = await fetch(firstDoc.document_url, { method: 'HEAD' });
              if (response.ok) {
                checks.push({
                  name: 'Test Actual Document URL',
                  status: 'success',
                  message: 'Document URL is accessible',
                  details: `HTTP ${response.status}`
                });
              } else {
                checks.push({
                  name: 'Test Actual Document URL',
                  status: 'error',
                  message: `Document URL returned HTTP ${response.status}`,
                  details: `URL: ${firstDoc.document_url.substring(0, 100)}...`
                });
              }
            } catch (error: any) {
              checks.push({
                name: 'Test Actual Document URL',
                status: 'error',
                message: 'Cannot access document URL',
                details: error.message
              });
            }
          }
        }
      }

      // Check 4: Get Supabase project URL
      const supabaseUrl = supabase.supabaseUrl;
      checks.push({
        name: 'Supabase Project URL',
        status: 'success',
        message: 'Connected to project',
        details: supabaseUrl
      });

    } catch (error: any) {
      checks.push({
        name: 'Storage Checker Error',
        status: 'error',
        message: error.message || 'Unknown error occurred',
        details: 'Check console for full error details'
      });
      console.error('Storage checker error:', error);
    }

    setResults(checks);
    setChecking(false);
    console.log('✅ Storage diagnostics complete');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage Bucket Diagnostics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button
            onClick={checkStorageBuckets}
            disabled={checking}
            className="w-full"
          >
            {checking ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              'Run Storage Diagnostics'
            )}
          </Button>

          {results.length > 0 && (
            <div className="space-y-3 mt-4">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success'
                      ? 'bg-green-50 border-green-200'
                      : result.status === 'error'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-yellow-50 border-yellow-200'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {result.status === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    ) : result.status === 'error' ? (
                      <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p
                        className={`font-semibold text-sm ${
                          result.status === 'success'
                            ? 'text-green-900'
                            : result.status === 'error'
                            ? 'text-red-900'
                            : 'text-yellow-900'
                        }`}
                      >
                        {result.name}
                      </p>
                      <p
                        className={`text-sm mt-1 ${
                          result.status === 'success'
                            ? 'text-green-700'
                            : result.status === 'error'
                            ? 'text-red-700'
                            : 'text-yellow-700'
                        }`}
                      >
                        {result.message}
                      </p>
                      {result.details && (
                        <p
                          className={`text-xs mt-2 font-mono break-all ${
                            result.status === 'success'
                              ? 'text-green-600'
                              : result.status === 'error'
                              ? 'text-red-600'
                              : 'text-yellow-600'
                          }`}
                        >
                          {result.details}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Check the browser console (F12) for detailed logs from this diagnostic.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
