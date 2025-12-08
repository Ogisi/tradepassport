import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertCircle } from 'lucide-react';

export function QuickStorageTest() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<string>('');

  const runTest = async () => {
    setTesting(true);
    setResult('');
    
    try {
      const { supabase } = await import('../lib/supabaseClient');
      
      console.log('\n🔍 === QUICK STORAGE TEST ===');
      console.log('Step 1: Getting Supabase instance...');
      console.log('Supabase URL:', supabase.supabaseUrl);
      
      // Step 1: List all buckets
      console.log('\nStep 2: Listing all storage buckets...');
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
      
      if (bucketsError) {
        const msg = `❌ FAILED TO LIST BUCKETS\n\nError: ${bucketsError.message}\n\nThis means your app cannot access Supabase Storage at all.\n\nPossible causes:\n- Wrong Supabase project URL\n- Invalid API key\n- Storage not enabled in your project`;
        console.error(msg);
        setResult(msg);
        setTesting(false);
        return;
      }
      
      console.log('✅ Successfully listed buckets:', buckets);
      console.log('Bucket names:', buckets.map(b => b.name));
      
      // Check if verification-documents exists
      const verificationBucket = buckets.find(b => b.name === 'verification-documents');
      
      if (!verificationBucket) {
        const msg = `❌ BUCKET DOES NOT EXIST\n\nYour Supabase project has ${buckets.length} bucket(s):\n${buckets.map(b => `- ${b.name}`).join('\n')}\n\nBUT "verification-documents" is NOT one of them!\n\n🔧 FIX: Run this SQL in Supabase SQL Editor:\n\nINSERT INTO storage.buckets (id, name, public)\nVALUES ('verification-documents', 'verification-documents', true);`;
        console.error(msg);
        setResult(msg);
        setTesting(false);
        return;
      }
      
      console.log('✅ verification-documents bucket exists!');
      console.log('Bucket details:', verificationBucket);
      
      // Step 2: Try to upload a test file
      console.log('\nStep 3: Testing file upload...');
      const testContent = 'This is a test file from TradePassport';
      const testBlob = new Blob([testContent], { type: 'text/plain' });
      const testFile = new File([testBlob], 'test.txt', { type: 'text/plain' });
      const testPath = `test-${Date.now()}.txt`;
      
      console.log('Uploading test file:', testPath);
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('verification-documents')
        .upload(testPath, testFile);
      
      if (uploadError) {
        const msg = `❌ UPLOAD FAILED\n\nBucket exists but cannot upload files!\n\nError: ${uploadError.message}\n\n🔧 FIX: Add storage policy:\n\nCREATE POLICY "Allow uploads"\nON storage.objects FOR INSERT\nTO authenticated\nWITH CHECK (bucket_id = 'verification-documents');`;
        console.error(msg);
        setResult(msg);
        setTesting(false);
        return;
      }
      
      console.log('✅ Upload successful!', uploadData);
      
      // Step 3: Get public URL
      console.log('\nStep 4: Getting public URL...');
      const { data: urlData } = supabase.storage
        .from('verification-documents')
        .getPublicUrl(testPath);
      
      console.log('Public URL:', urlData.publicUrl);
      
      // Step 4: Test if URL is accessible
      console.log('\nStep 5: Testing if URL is accessible...');
      try {
        const response = await fetch(urlData.publicUrl, { method: 'HEAD' });
        console.log('URL Response:', response.status, response.statusText);
        
        if (response.ok) {
          const msg = `✅ EVERYTHING WORKS!\n\nBucket: verification-documents ✓\nUpload: Success ✓\nPublic URL: ${urlData.publicUrl}\nURL accessible: Yes ✓\n\nYour storage is configured correctly!\n\nIf you're still seeing errors, the problem might be:\n1. Old documents with bad URLs in database\n2. Cache issue - try hard refresh (Ctrl+Shift+R)\n3. Different Supabase project`;
          console.log(msg);
          setResult(msg);
          
          // Clean up test file
          await supabase.storage
            .from('verification-documents')
            .remove([testPath]);
          console.log('🧹 Cleaned up test file');
        } else {
          const msg = `⚠️ UPLOAD WORKS BUT URL NOT ACCESSIBLE\n\nFile uploaded successfully but URL returned HTTP ${response.status}\n\nURL: ${urlData.publicUrl}\n\n🔧 FIX: Make bucket public:\n\nUPDATE storage.buckets\nSET public = true\nWHERE id = 'verification-documents';`;
          console.log(msg);
          setResult(msg);
        }
      } catch (fetchError: any) {
        const msg = `⚠️ UPLOAD WORKS BUT URL NOT ACCESSIBLE\n\nFile uploaded but cannot access URL\n\nError: ${fetchError.message}\n\nURL: ${urlData.publicUrl}\n\n🔧 FIX: Check bucket public setting`;
        console.log(msg);
        setResult(msg);
      }
      
    } catch (error: any) {
      const msg = `❌ TEST FAILED\n\nError: ${error.message}\n\nCheck browser console for details.`;
      console.error('Test error:', error);
      setResult(msg);
    }
    
    setTesting(false);
    console.log('🏁 Test complete\n');
  };

  return (
    <Card className="border-2 border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-900">
          <AlertCircle className="h-5 w-5" />
          Quick Storage Test
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-orange-800">
            This will test if the verification-documents bucket actually exists and works.
            Check the browser console (F12) for detailed logs.
          </p>
          
          <Button 
            onClick={runTest} 
            disabled={testing}
            className="w-full bg-orange-600 hover:bg-orange-700"
          >
            {testing ? 'Testing...' : 'Run Quick Test'}
          </Button>
          
          {result && (
            <div className="mt-4 p-4 bg-white border border-orange-300 rounded-lg">
              <pre className="text-xs whitespace-pre-wrap font-mono">{result}</pre>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
