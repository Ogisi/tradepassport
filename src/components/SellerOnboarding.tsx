import React, { useState } from 'react';
import { ArrowLeft, Upload, CheckCircle, AlertCircle, FileText, Building, User, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';

interface SellerOnboardingProps {
  onPageChange: (page: string) => void;
}

export function SellerOnboarding({ onPageChange }: SellerOnboardingProps) {
  const { user, isLoggedIn } = useAuth();
  const [step, setStep] = useState(isLoggedIn ? 'verification' : 'auth');
  const [sellerType, setSellerType] = useState<'individual' | 'business'>('individual');
  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    category: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    registrationNumber: '',
    taxId: ''
  });
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDocumentUpload = async (docType: string, file: File) => {
    // Handle actual file upload to Supabase Storage
    setLoading(true);
    
    try {
      console.log('Uploading file:', file.name, 'for', docType);
      
      // Import storage upload function
      const { uploadVerificationDocument } = await import('../lib/storageUpload');
      
      // Upload to Supabase Storage
      const result = await uploadVerificationDocument(file, user?.id || 'guest', docType);
      
      // Save document URL to user's verification documents
      const { supabase } = await import('../lib/supabaseClient');
      
      // Update or insert verification document record
      const { error: docError } = await supabase
        .from('seller_verification_documents')
        .upsert({
          user_id: user?.id,
          document_type: docType,
          document_url: result.url,
          status: 'pending',
          uploaded_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,document_type'
        });
      
      if (docError) {
        console.error('Error saving document record:', docError);
        throw docError;
      }
      
      setUploadedDocs(prev => [...prev, docType]);
      toast.success(`${file.name} uploaded successfully`);
      
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitApplication = async () => {
    setLoading(true);
    try {
      // Submit seller application
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mark user as seller in localStorage (for demo purposes)
      const mockUser = {
        id: Date.now().toString(),
        email: 'seller@tradepassport.com',
        firstName: 'New',
        lastName: 'Seller',
        isSeller: true
      };
      localStorage.setItem('currentUser', JSON.stringify(mockUser));
      
      toast.success('Application submitted successfully! Redirecting to seller dashboard...');
      
      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        onPageChange('dashboard');
      }, 1500);
      
    } catch (error) {
      toast.error('Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-[#2d5016]">Start Selling on TradePassport</CardTitle>
            <p className="text-gray-600">Join thousands of African sellers reaching global markets</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button 
                onClick={() => onPageChange('login')}
                variant="outline"
                className="w-full"
              >
                Login
              </Button>
              <Button 
                onClick={() => onPageChange('login')}
                className="w-full bg-[#2d5016] hover:bg-[#1f3810]"
              >
                Sign Up
              </Button>
            </div>
            
            <div className="text-center pt-4">
              <Button
                variant="ghost"
                onClick={() => onPageChange('home')}
                className="text-gray-600"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => onPageChange('home')}
              className="text-gray-600"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-[#2d5016]">Become a Seller</h1>
              <p className="text-gray-600">Join the African marketplace</p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <Tabs value={step} onValueChange={setStep}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="type" disabled={!isLoggedIn}>1. Seller Type</TabsTrigger>
              <TabsTrigger value="details" disabled={!isLoggedIn}>2. Business Details</TabsTrigger>
              <TabsTrigger value="verification" disabled={!isLoggedIn}>3. Verification</TabsTrigger>
            </TabsList>

            {/* Step 1: Seller Type */}
            <TabsContent value="type" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Choose Your Seller Type</CardTitle>
                  <p className="text-gray-600">Select the type that best describes your business</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <Card 
                      className={`cursor-pointer border-2 transition-colors ${
                        sellerType === 'individual' ? 'border-[#2d5016] bg-[#f5f3f0]' : 'border-gray-200'
                      }`}
                      onClick={() => setSellerType('individual')}
                    >
                      <CardContent className="p-6 text-center">
                        <User className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Individual Seller</h3>
                        <p className="text-sm text-gray-600 mb-4">
                          Perfect for artisans, crafters, and individual entrepreneurs
                        </p>
                        <ul className="text-xs text-gray-500 space-y-1">
                          <li>• Personal identification required</li>
                          <li>• Simplified setup process</li>
                          <li>• Perfect for handmade goods</li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card 
                      className={`cursor-pointer border-2 transition-colors ${
                        sellerType === 'business' ? 'border-[#2d5016] bg-[#f5f3f0]' : 'border-gray-200'
                      }`}
                      onClick={() => setSellerType('business')}
                    >
                      <CardContent className="p-6 text-center">
                        <Building className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Business Seller</h3>
                        <p className="text-sm text-gray-600 mb-4">
                          For registered businesses, cooperatives, and organizations
                        </p>
                        <ul className="text-xs text-gray-500 space-y-1">
                          <li>• Business registration required</li>
                          <li>• Full business features</li>
                          <li>• Higher selling limits</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex justify-end">
                    <Button 
                      onClick={() => setStep('details')}
                      className="bg-[#2d5016] hover:bg-[#1f3810]"
                    >
                      Continue
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 2: Business Details */}
            <TabsContent value="details" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Business Information</CardTitle>
                  <p className="text-gray-600">Provide details about your business</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName">
                        {sellerType === 'individual' ? 'Display Name' : 'Business Name'} *
                      </Label>
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={(e) => handleInputChange('businessName', e.target.value)}
                        placeholder={sellerType === 'individual' ? 'Your store name' : 'Your business name'}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your main category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fashion">Fashion & Textiles</SelectItem>
                          <SelectItem value="cash-crops">Cash Crops</SelectItem>
                          <SelectItem value="art">Art & Crafts</SelectItem>
                          <SelectItem value="jewelry">Jewelry</SelectItem>
                          <SelectItem value="food">Food & Spices</SelectItem>
                          <SelectItem value="home">Home & Decor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="+1234567890"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">Website (optional)</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>

                    {sellerType === 'business' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="registrationNumber">Business Registration Number *</Label>
                          <Input
                            id="registrationNumber"
                            value={formData.registrationNumber}
                            onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                            placeholder="Your business registration number"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="taxId">Tax ID (optional)</Label>
                          <Input
                            id="taxId"
                            value={formData.taxId}
                            onChange={(e) => handleInputChange('taxId', e.target.value)}
                            placeholder="Your tax identification number"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Business Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe your business, products, and what makes you unique..."
                      rows={4}
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        placeholder="Street address"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="City"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country *</Label>
                      <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nigeria">Nigeria</SelectItem>
                          <SelectItem value="ghana">Ghana</SelectItem>
                          <SelectItem value="kenya">Kenya</SelectItem>
                          <SelectItem value="south-africa">South Africa</SelectItem>
                          <SelectItem value="egypt">Egypt</SelectItem>
                          <SelectItem value="morocco">Morocco</SelectItem>
                          <SelectItem value="usa">United States</SelectItem>
                          <SelectItem value="uk">United Kingdom</SelectItem>
                          <SelectItem value="canada">Canada</SelectItem>
                          <SelectItem value="dubai">Dubai</SelectItem>
                          <SelectItem value="uae">United Arab Emirates</SelectItem>
                          <SelectItem value="china">China</SelectItem>
                          <SelectItem value="turkey">Turkey</SelectItem>
                          <SelectItem value="germany">Germany</SelectItem>
                          <SelectItem value="france">France</SelectItem>
                          <SelectItem value="australia">Australia</SelectItem>
                          <SelectItem value="japan">Japan</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button 
                      variant="outline"
                      onClick={() => setStep('type')}
                    >
                      Back
                    </Button>
                    <Button 
                      onClick={() => setStep('verification')}
                      className="bg-[#2d5016] hover:bg-[#1f3810]"
                    >
                      Continue to Verification
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 3: Verification */}
            <TabsContent value="verification" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-[#2d5016]" />
                    <span>Document Verification</span>
                  </CardTitle>
                  <p className="text-gray-600">
                    Upload required documents to verify your {sellerType}. All documents are securely processed.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Payment Policy Notice */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">Payment & Commission Policy</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• <strong>Platform Commission:</strong> 10% flat rate per successful sale</li>
                      <li>• Payments are held securely until goods are delivered to customers</li>
                      <li>• Funds are released after customer confirmation or 7 days post-delivery</li>
                      <li>• Customers can return eligible items within our return policy</li>
                      <li>• All transactions processed securely via Flutterwave</li>
                    </ul>
                    <div className="mt-3 pt-3 border-t border-blue-300">
                      <p className="text-xs text-blue-700">
                        <strong>Example:</strong> For a $100 sale, you receive $90 after delivery confirmation.
                      </p>
                    </div>
                  </div>

                  {/* Document Upload Section */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Required Documents</h4>
                    
                    {sellerType === 'individual' ? (
                      <div className="space-y-4">
                        <DocumentUpload
                          title="Government-issued ID"
                          description="National ID, Passport, or Driver's License"
                          docType="government-id"
                          uploaded={uploadedDocs.includes('government-id')}
                          onUpload={(file) => handleDocumentUpload('government-id', file)}
                          loading={loading}
                        />
                        <DocumentUpload
                          title="Proof of Address"
                          description="Utility bill or bank statement (within 3 months)"
                          docType="proof-address"
                          uploaded={uploadedDocs.includes('proof-address')}
                          onUpload={(file) => handleDocumentUpload('proof-address', file)}
                          loading={loading}
                        />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <DocumentUpload
                          title="Business Registration Certificate"
                          description="Official business registration document"
                          docType="business-registration"
                          uploaded={uploadedDocs.includes('business-registration')}
                          onUpload={(file) => handleDocumentUpload('business-registration', file)}
                          loading={loading}
                        />
                        <DocumentUpload
                          title="Tax Registration Certificate"
                          description="Tax identification document"
                          docType="tax-certificate"
                          uploaded={uploadedDocs.includes('tax-certificate')}
                          onUpload={(file) => handleDocumentUpload('tax-certificate', file)}
                          loading={loading}
                        />
                        <DocumentUpload
                          title="Bank Account Verification"
                          description="Bank statement or account verification letter"
                          docType="bank-verification"
                          uploaded={uploadedDocs.includes('bank-verification')}
                          onUpload={(file) => handleDocumentUpload('bank-verification', file)}
                          loading={loading}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between">
                    <Button 
                      variant="outline"
                      onClick={() => setStep('details')}
                    >
                      Back
                    </Button>
                    <Button 
                      onClick={handleSubmitApplication}
                      disabled={uploadedDocs.length < (sellerType === 'individual' ? 2 : 3) || loading}
                      className="bg-[#2d5016] hover:bg-[#1f3810]"
                    >
                      {loading ? 'Submitting...' : 'Submit Application'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

// Document Upload Component
function DocumentUpload({ 
  title, 
  description, 
  docType, 
  uploaded, 
  onUpload, 
  loading 
}: {
  title: string;
  description: string;
  docType: string;
  uploaded: boolean;
  onUpload: (file: File) => void;
  loading: boolean;
}) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h5 className="font-medium">{title}</h5>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        <div className="flex items-center space-x-3">
          {uploaded ? (
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="h-3 w-3 mr-1" />
              Uploaded
            </Badge>
          ) : (
            <>
              <input
                type="file"
                id={`file-${docType}`}
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
                disabled={loading}
              />
              <label htmlFor={`file-${docType}`}>
                <Button 
                  as="span"
                  disabled={loading}
                  size="sm"
                  variant="outline"
                  className="cursor-pointer"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {loading ? 'Uploading...' : 'Upload'}
                </Button>
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}