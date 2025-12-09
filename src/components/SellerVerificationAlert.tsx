import React, { useState, useEffect } from 'react';
import { AlertCircle, Shield, Upload, Clock, CheckCircle, X } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';

export function SellerVerificationAlert() {
  const { user } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [utilityBill, setUtilityBill] = useState<File | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Check if user is a seller or publisher
  const isSeller = user?.isSeller || user?.isBookSeller;
  
  // Check verification status from seller_profiles table
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'verified' | 'none'>('none');
  const [accountCreatedDate, setAccountCreatedDate] = useState<Date | null>(null);
  const [daysRemaining, setDaysRemaining] = useState(7);

  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!user?.id || !isSeller) return;

      try {
        const { supabase } = await import('../lib/supabaseClient');
        
        // First check seller_verification_documents for the latest status
        const { data: verificationDocs, error: docsError } = await supabase
          .from('seller_verification_documents')
          .select('*')
          .eq('user_id', user.id)
          .order('uploaded_at', { ascending: false })
          .limit(1);
        
        let latestDocStatus = 'none';
        if (verificationDocs && verificationDocs.length > 0 && !docsError) {
          const latestDoc = verificationDocs[0];
          console.log('📋 Latest verification document status:', latestDoc.status);
          
          // Map document status to our alert status
          if (latestDoc.status === 'approved') {
            latestDocStatus = 'verified';
          } else if (latestDoc.status === 'pending') {
            latestDocStatus = 'pending';
          } else if (latestDoc.status === 'rejected') {
            latestDocStatus = 'none'; // Show as needing resubmission
          }
        }
        
        // Check if seller_profiles exists
        const { data: profile, error } = await supabase
          .from('seller_profiles')
          .select('verification_status, created_at')
          .eq('user_id', user.id)
          .single();

        if (error) {
          // No profile exists, use document status or default to none
          console.log('No seller profile found, using document status:', latestDocStatus);
          setVerificationStatus(latestDocStatus as 'pending' | 'verified' | 'none');
          
          // Use user account created date
          const { data: userData } = await supabase
            .from('users')
            .select('created_at')
            .eq('id', user.id)
            .single();
          
          if (userData?.created_at) {
            const createdDate = new Date(userData.created_at);
            setAccountCreatedDate(createdDate);
            
            // Calculate days remaining
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - createdDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const remaining = Math.max(0, 7 - diffDays);
            setDaysRemaining(remaining);
          }
          return;
        }

        // Sync seller_profiles with document status if they differ
        if (latestDocStatus === 'verified' && profile.verification_status !== 'verified') {
          console.log('🔄 Syncing seller_profiles to verified status');
          await supabase
            .from('seller_profiles')
            .update({ verification_status: 'verified', updated_at: new Date().toISOString() })
            .eq('user_id', user.id);
          setVerificationStatus('verified');
        } else if (latestDocStatus === 'pending' && profile.verification_status !== 'pending') {
          console.log('🔄 Syncing seller_profiles to pending status');
          await supabase
            .from('seller_profiles')
            .update({ verification_status: 'pending', updated_at: new Date().toISOString() })
            .eq('user_id', user.id);
          setVerificationStatus('pending');
        } else {
          setVerificationStatus(profile.verification_status);
        }
        
        if (profile.verification_status === 'verified' || latestDocStatus === 'verified') {
          // Hide alert if verified
          setDismissed(true);
        } else if (profile.verification_status === 'pending' || latestDocStatus === 'pending') {
          // Calculate days since account creation
          const createdDate = new Date(profile.created_at);
          setAccountCreatedDate(createdDate);
          
          const now = new Date();
          const diffTime = now.getTime() - createdDate.getTime(); // Remove Math.abs to get actual time passed
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const remaining = Math.max(0, 7 - diffDays);
          setDaysRemaining(remaining);
        }
      } catch (error) {
        console.error('Error checking verification status:', error);
      }
    };

    checkVerificationStatus();
    
    // Set up polling to check verification status every 30 seconds
    const pollingInterval = setInterval(() => {
      console.log('🔄 SellerVerificationAlert: Polling for verification status updates...');
      checkVerificationStatus();
    }, 30000); // 30 seconds
    
    // Cleanup interval on unmount
    return () => {
      clearInterval(pollingInterval);
    };
  }, [user, isSeller]);

  const handleUploadDocuments = async () => {
    if (!idDocument || !utilityBill) {
      toast.error('Please upload both documents');
      return;
    }

    try {
      setUploading(true);
      const { supabase } = await import('../lib/supabaseClient');
      const { uploadVerificationDocument } = await import('../lib/storageUpload');

      // Upload ID document
      console.log('📤 Uploading ID document...');
      console.log('File details:', { name: idDocument.name, size: idDocument.size, type: idDocument.type });
      const idResult = await uploadVerificationDocument(idDocument, user?.id || 'guest', 'id');
      console.log('✅ ID upload complete:', idResult);
      
      // Verify the upload worked
      if (!idResult || !idResult.url || !idResult.path) {
        throw new Error('ID document upload failed - no URL returned');
      }
      
      // Upload utility bill
      console.log('📤 Uploading utility bill...');
      console.log('File details:', { name: utilityBill.name, size: utilityBill.size, type: utilityBill.type });
      const billResult = await uploadVerificationDocument(utilityBill, user?.id || 'guest', 'utility');
      console.log('✅ Utility bill upload complete:', billResult);
      
      // Verify the upload worked
      if (!billResult || !billResult.url || !billResult.path) {
        throw new Error('Utility bill upload failed - no URL returned');
      }

      console.log('💾 Saving verification documents to database...');

      // STEP 1: Create verification document records in seller_verification_documents table
      // Save ID document
      console.log('📝 Creating ID document record...');
      console.log('ID Result:', { url: idResult.url, path: idResult.path });
      const { error: idDocError } = await supabase
        .from('seller_verification_documents')
        .insert({
          user_id: user?.id,
          document_type: 'id',
          document_url: idResult.url,
          storage_path: idResult.path,
          status: 'pending',
          uploaded_at: new Date().toISOString()
        });

      if (idDocError) {
        console.error('❌ Error saving ID document:', idDocError);
        
        // Check if this is an RLS policy error
        if (idDocError.message && idDocError.message.includes('row-level security policy')) {
          throw new Error(
            'Database permission error: Row Level Security policies need to be configured. ' +
            'Please ask your admin to set up RLS policies for the seller_verification_documents table. ' +
            'See SUPABASE_RLS_SETUP.md for instructions.'
          );
        }
        
        throw new Error(`Failed to save ID document: ${idDocError.message}`);
      }
      console.log('✅ ID document record created');

      // Save utility bill document
      console.log('📝 Creating utility bill document record...');
      console.log('Bill Result:', { url: billResult.url, path: billResult.path });
      const { error: billDocError } = await supabase
        .from('seller_verification_documents')
        .insert({
          user_id: user?.id,
          document_type: 'utility',
          document_url: billResult.url,
          storage_path: billResult.path,
          status: 'pending',
          uploaded_at: new Date().toISOString()
        });

      if (billDocError) {
        console.error('❌ Error saving utility bill document:', billDocError);
        
        // Check if this is an RLS policy error
        if (billDocError.message && billDocError.message.includes('row-level security policy')) {
          throw new Error(
            'Database permission error: Row Level Security policies need to be configured. ' +
            'Please ask your admin to set up RLS policies for the seller_verification_documents table. ' +
            'See SUPABASE_RLS_SETUP.md for instructions.'
          );
        }
        
        throw new Error(`Failed to save utility bill document: ${billDocError.message}`);
      }
      console.log('✅ Utility bill document record created');

      // STEP 2: Create or update seller_profile (for seller status tracking)
      const { data: existingProfile } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (existingProfile) {
        // Update existing profile
        await supabase
          .from('seller_profiles')
          .update({
            verification_status: 'pending',
            id_document_url: idResult.url,
            document_url: billResult.url,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user?.id);
        console.log('✅ Updated existing seller profile');
      } else {
        // Create new profile
        await supabase
          .from('seller_profiles')
          .insert({
            user_id: user?.id,
            business_name: `${user?.firstName} ${user?.lastName}`,
            verification_status: 'pending',
            id_document_url: idResult.url,
            document_url: billResult.url
          });
        console.log('✅ Created new seller profile');
      }

      toast.success('Documents uploaded successfully! Your account is now under review.');
      setShowDialog(false);
      setVerificationStatus('pending');
      
      // Reset form
      setIdDocument(null);
      setUtilityBill(null);
    } catch (error) {
      console.error('❌ Error uploading documents:', error);
      
      // Show detailed error message
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload documents. Please try again.';
      
      if (errorMessage.includes('Row Level Security') || errorMessage.includes('RLS')) {
        toast.error(
          'Database permission error! Please contact support or check the SUPABASE_RLS_SETUP.md file for setup instructions.',
          { duration: 10000 }
        );
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setUploading(false);
    }
  };

  // Don't show if user is not a seller/publisher
  if (!isSeller) return null;
  
  // Don't show if verified or dismissed
  if (verificationStatus === 'verified' || dismissed) return null;

  return (
    <>
      <Card className={`mb-6 ${daysRemaining <= 2 ? 'border-red-500 border-2' : 'border-orange-500 border-2'}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4 flex-1">
              <div className={`p-3 rounded-full ${daysRemaining <= 2 ? 'bg-red-100' : 'bg-orange-100'}`}>
                {verificationStatus === 'pending' ? (
                  <Clock className={`h-6 w-6 ${daysRemaining <= 2 ? 'text-red-600' : 'text-orange-600'}`} />
                ) : (
                  <AlertCircle className={`h-6 w-6 ${daysRemaining <= 2 ? 'text-red-600' : 'text-orange-600'}`} />
                )}
              </div>
              <div className="flex-1">
                <h3 className={`text-lg font-semibold mb-2 ${daysRemaining <= 2 ? 'text-red-900' : 'text-orange-900'}`}>
                  {verificationStatus === 'pending' 
                    ? 'Account Verification Pending' 
                    : 'Account Verification Required'}
                </h3>
                
                {verificationStatus === 'pending' ? (
                  <div className="space-y-2">
                    <p className="text-gray-700">
                      Your verification documents are under review. This process typically takes 24-48 hours.
                    </p>
                    <div className="flex items-center space-x-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-green-700">Documents uploaded successfully</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-gray-700">
                      To continue selling on TradePassport, please upload verification documents:
                    </p>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1 ml-4">
                      <li>Valid government-issued ID (Passport, National ID, or Driver's License)</li>
                      <li>Recent utility bill (Electricity, Water, or Internet bill from last 3 months)</li>
                    </ul>
                    <div className={`mt-3 p-3 ${daysRemaining <= 2 ? 'bg-red-50 border border-red-200' : 'bg-orange-50 border border-orange-200'} rounded-lg`}>
                      <p className={`text-sm ${daysRemaining <= 2 ? 'text-red-800' : 'text-orange-800'} font-semibold`}>
                        ⚠️ {daysRemaining === 0 
                          ? 'Deadline reached! Upload documents immediately to avoid account termination.'
                          : `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining to upload documents`}
                      </p>
                      {daysRemaining > 0 && (
                        <p className="text-xs text-gray-600 mt-1">
                          Failure to upload verification documents within 7 days will result in account termination.
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                {verificationStatus !== 'pending' && (
                  <Button 
                    onClick={() => setShowDialog(true)}
                    className="mt-4 bg-[#2d5016] hover:bg-[#1f3810]"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Verification Documents
                  </Button>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDismissed(true)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-[#2d5016]" />
              <span>Upload Verification Documents</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="id-document">
                Valid ID Document* (Passport, National ID, Driver's License)
              </Label>
              <Input
                id="id-document"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setIdDocument(file);
                }}
                className="cursor-pointer"
              />
              {idDocument && (
                <p className="text-xs text-green-600">✓ {idDocument.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="utility-bill">
                Recent Utility Bill* (Last 3 months)
              </Label>
              <Input
                id="utility-bill"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setUtilityBill(file);
                }}
                className="cursor-pointer"
              />
              {utilityBill && (
                <p className="text-xs text-green-600">✓ {utilityBill.name}</p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Privacy Notice:</strong> Your documents are encrypted and stored securely. 
                They will only be used for verification purposes.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowDialog(false)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadDocuments}
              disabled={!idDocument || !utilityBill || uploading}
              className="bg-[#2d5016] hover:bg-[#1f3810]"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Documents
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}