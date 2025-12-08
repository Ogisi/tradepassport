import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Database, Loader2 } from 'lucide-react';

export function BucketConfigChecker() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<string>('');

  const checkBucketConfig = async () => {
    setChecking(true);
    setResult('Checking bucket configuration...\n\n');
    
    try {
      const { supabase } = await import('../lib/supabaseClient');
      
      console.log('🔍 Checking bucket configuration via SQL...');
      
      // Query the buckets table directly
      const { data: buckets, error: bucketsError } = await supabase
        .from('buckets')
        .select('*')
        .eq('id', 'verification-documents')
        .maybeSingle();
      
      if (bucketsError) {
        console.error('Error querying buckets table:', bucketsError);
        
        // Try querying via RPC or direct SQL
        const { data: sqlResult, error: sqlError } = await supabase.rpc('get_bucket_config', {
          bucket_name: 'verification-documents'
        }).maybeSingle();
        
        if (sqlError) {
          setResult(`❌ Cannot query bucket configuration\n\nError: ${bucketsError.message}\n\nThe bucket table might not be accessible via the anon key.\n\n🔧 Solution: Use Supabase Dashboard → Storage → verification-documents → Settings to check MIME type restrictions.`);
        } else {
          displayBucketInfo(sqlResult);
        }
      } else {
        displayBucketInfo(buckets);
      }
      
    } catch (error: any) {
      console.error('Bucket config check error:', error);
      setResult(`❌ Error: ${error.message}\n\nCheck console for details.`);
    }
    
    setChecking(false);
  };
  
  const displayBucketInfo = (bucket: any) => {
    if (!bucket) {
      setResult(`❌ BUCKET NOT FOUND IN DATABASE\n\nThe "verification-documents" bucket does not exist in the storage.buckets table.\n\n🔧 FIX: Run this SQL:\n\nINSERT INTO storage.buckets (id, name, public)\nVALUES ('verification-documents', 'verification-documents', true);`);
      return;
    }
    
    let info = '📋 BUCKET CONFIGURATION\n\n';
    info += `Bucket ID: ${bucket.id}\n`;
    info += `Name: ${bucket.name}\n`;
    info += `Public: ${bucket.public ? 'Yes ✅' : 'No ❌'}\n`;
    info += `Created: ${new Date(bucket.created_at).toLocaleString()}\n\n`;
    
    // Check MIME type restrictions
    if (bucket.allowed_mime_types) {
      info += `⚠️ MIME TYPE RESTRICTIONS ENABLED\n\n`;
      info += `Allowed types:\n`;
      if (Array.isArray(bucket.allowed_mime_types)) {
        bucket.allowed_mime_types.forEach((type: string) => {
          info += `  - ${type}\n`;
        });
      } else {
        info += `  ${bucket.allowed_mime_types}\n`;
      }
      info += `\n🔧 FIX: Update bucket to allow image and PDF uploads:\n\n`;
      info += `UPDATE storage.buckets\n`;
      info += `SET allowed_mime_types = ARRAY[\n`;
      info += `  'image/jpeg',\n`;
      info += `  'image/jpg',\n`;
      info += `  'image/png',\n`;
      info += `  'application/pdf'\n`;
      info += `]::text[]\n`;
      info += `WHERE id = 'verification-documents';`;
    } else {
      info += `✅ NO MIME TYPE RESTRICTIONS\n`;
      info += `All file types are allowed.\n`;
    }
    
    info += `\n\n`;
    
    // Check file size limit
    if (bucket.file_size_limit) {
      const sizeMB = bucket.file_size_limit / (1024 * 1024);
      info += `File Size Limit: ${sizeMB.toFixed(2)} MB\n`;
    } else {
      info += `File Size Limit: None (unlimited)\n`;
    }
    
    console.log('Bucket info:', info);
    setResult(info);
  };

  return (
    <Card className="border-2 border-purple-200 bg-purple-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-900">
          <Database className="h-5 w-5" />
          Bucket Configuration Checker
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-purple-800">
            Check the actual bucket settings in the database to see if there are MIME type restrictions.
          </p>
          
          <Button 
            onClick={checkBucketConfig} 
            disabled={checking}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            {checking ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              'Check Bucket Config'
            )}
          </Button>
          
          {result && (
            <div className="mt-4 p-4 bg-white border border-purple-300 rounded-lg">
              <pre className="text-xs whitespace-pre-wrap font-mono">{result}</pre>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-purple-100 border border-purple-300 rounded-lg">
            <p className="text-xs text-purple-800">
              <strong>💡 Manual Check:</strong> Go to Supabase Dashboard → Storage → 
              verification-documents → Settings icon (⚙️) → Check "Allowed MIME types"
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
