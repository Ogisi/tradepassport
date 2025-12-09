import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  BookOpen, 
  Upload, 
  DollarSign, 
  Info, 
  CheckCircle, 
  FileText,
  GraduationCap,
  Briefcase,
  Repeat,
  Video,
  Clock,
  Zap,
  AlertCircle,
  Shield
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../lib/AuthContext';

interface PublishDigitalProductProps {
  onPageChange: (page: string) => void;
}

export function PublishDigitalProduct({ onPageChange }: PublishDigitalProductProps) {
  const { user, updateUser, refreshUser } = useAuth();
  const [productType, setProductType] = useState<'book' | 'course' | 'service' | 'subscription'>('book');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [productData, setProductData] = useState({
    // Common fields
    title: '',
    author: '',
    category: '',
    description: '',
    price: '',
    coverImage: null as File | null,
    externalLink: '', // NEW: External link for digital products/courses
    
    // Book-specific
    format: 'eBook',
    ebookPrice: '',
    isbn: '',
    pages: '',
    
    // Course-specific
    duration: '',
    lessons: '',
    level: 'Beginner',
    syllabus: '',
    videoFile: null as File | null,
    
    // Service-specific
    deliveryTime: '',
    revisions: '',
    requirements: '',
    
    // Subscription-specific
    billingCycle: 'monthly',
    downloads: '',
    assets: '',
    
    termsAccepted: false
  });

  const handleInputChange = (field: string, value: any) => {
    setProductData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field: string, file: File | null) => {
    setProductData(prev => ({ ...prev, [field]: file }));
  };

  const handleSubmit = async () => {
    console.log('🚀 Starting digital product publish process...');
    console.log('📋 Product type:', productType);
    console.log('📋 Product data:', { 
      title: productData.title, 
      author: productData.author, 
      category: productData.category,
      price: productData.price,
      hasCoverImage: !!productData.coverImage,
      hasVideoFile: !!productData.videoFile,
      termsAccepted: productData.termsAccepted
    });
    
    // Validate required fields
    if (!productData.title || !productData.author || !productData.category || !productData.description) {
      console.log('❌ Validation failed: Missing required fields');
      toast.error('Please fill in all required fields');
      return;
    }

    if (!productData.price || parseFloat(productData.price) <= 0) {
      console.log('❌ Validation failed: Invalid price');
      toast.error('Please enter a valid price');
      return;
    }

    if (!productData.termsAccepted) {
      console.log('❌ Validation failed: Terms not accepted');
      toast.error('Please accept the terms and conditions');
      return;
    }

    if (!user) {
      console.log('❌ Validation failed: User not logged in');
      toast.error('You must be logged in to publish products');
      return;
    }
    
    if (!productData.coverImage) {
      console.log('❌ Validation failed: No cover image');
      toast.error('Please upload a cover image');
      return;
    }

    // Prevent double submission
    if (loading) {
      console.log('⚠️ Upload already in progress, ignoring duplicate request');
      return;
    }

    setLoading(true);
    console.log('🔒 Upload locked, proceeding with publish...');
    
    try {
      // Check seller verification status before proceeding
      console.log('🔍 Checking seller verification status for user:', user.id);
      const startTime = Date.now();
      const { supabase } = await import('../lib/supabaseClient');
      
      // Check if seller profile exists and is verified with timeout
      console.log('📞 Querying seller_profiles table...');
      const profileQueryPromise = supabase
        .from('seller_profiles')
        .select('verification_status')
        .eq('user_id', user.id)
        .single();
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Verification check timeout after 10 seconds')), 10000)
      );
      
      const { data: sellerProfile, error: profileError } = await Promise.race([
        profileQueryPromise,
        timeoutPromise
      ]) as any;
      
      const checkTime = Date.now() - startTime;
      console.log(`✅ Verification check completed in ${checkTime}ms`);
      
      if (profileError && profileError.code !== 'PGRST116') {
        // PGRST116 means no rows returned - we'll handle that below
        console.error('❌ Error checking seller profile:', profileError);
        console.error('Error code:', profileError.code);
        console.error('Error details:', profileError.details);
        console.error('Error hint:', profileError.hint);
        throw new Error('Failed to verify seller status. Please try again.');
      }
      
      // If no profile exists or not verified, show appropriate error
      if (!sellerProfile) {
        console.log('⚠️ No seller profile found for user');
        toast.error('You must complete seller verification before uploading digital products. Please submit your verification documents first.', { duration: 5000 });
        setLoading(false);
        return;
      }
      
      console.log('📋 Seller verification status:', sellerProfile.verification_status);
      
      if (sellerProfile.verification_status === 'pending') {
        console.log('⚠️ Seller verification is pending');
        toast.error('Your verification documents are pending review. You can upload products once your account is verified.', { duration: 5000 });
        setLoading(false);
        return;
      }
      
      if (sellerProfile.verification_status === 'rejected') {
        console.log('⚠️ Seller verification was rejected');
        toast.error('Your verification was rejected. Please resubmit your documents to continue.', { duration: 5000 });
        setLoading(false);
        return;
      }
      
      if (sellerProfile.verification_status !== 'verified') {
        console.log('⚠️ Seller is not verified, status:', sellerProfile.verification_status);
        toast.error('You must complete seller verification before uploading digital products.', { duration: 5000 });
        setLoading(false);
        return;
      }
      
      console.log('✅ Seller is verified, proceeding with upload...');
      
      // Upload cover image (REQUIRED)
      console.log('📤 Uploading cover image to Supabase Storage...');
      console.log('📁 Cover image details:', {
        name: productData.coverImage.name,
        size: `${(productData.coverImage.size / 1024).toFixed(2)} KB`,
        type: productData.coverImage.type
      });
      
      toast.info('Uploading cover image...', { duration: 2000 });
      const uploadStartTime = Date.now();
      
      const { uploadDigitalProductCover } = await import('../lib/storageUpload');
      const coverUploadResult = await uploadDigitalProductCover(productData.coverImage, user.id);
      const coverImageUrl = coverUploadResult.url;
      
      const uploadTime = Date.now() - uploadStartTime;
      console.log(`✅ Cover image uploaded successfully in ${uploadTime}ms:`, coverImageUrl);
      toast.success('Cover image uploaded!', { duration: 1500 });

      // Upload video file if provided (for courses)
      let videoFileUrl = null;
      if (productData.videoFile) {
        console.log('📤 Uploading video file to Supabase Storage...');
        console.log('📁 Video file details:', {
          name: productData.videoFile.name,
          size: `${(productData.videoFile.size / 1024 / 1024).toFixed(2)} MB`,
          type: productData.videoFile.type
        });
        
        toast.info('Uploading video file (this may take a while)...', { duration: 3000 });
        const videoStartTime = Date.now();
        
        const { uploadCourseVideo } = await import('../lib/storageUpload');
        const videoUploadResult = await uploadCourseVideo(productData.videoFile, user.id);
        videoFileUrl = videoUploadResult.url;
        
        const videoTime = Date.now() - videoStartTime;
        console.log(`✅ Video file uploaded successfully in ${videoTime}ms:`, videoFileUrl);
        toast.success('Video uploaded!', { duration: 1500 });
      }

      // Prepare payload for digital_products table
      const digitalProductPayload: any = {
        publisher_id: user.id, // Changed from seller_id to publisher_id
        product_type: productType,
        status: 'pending', // All new products start as pending
        title: productData.title,
        author: productData.author,
        category: productData.category,
        description: productData.description,
        price: parseFloat(productData.price),
        cover_image: coverImageUrl,
        video_url: videoFileUrl,
        external_link: productData.externalLink || null, // NEW: Store external link
      };

      // Add type-specific fields
      if (productType === 'book') {
        digitalProductPayload.format = productData.format;
        digitalProductPayload.isbn = productData.isbn || null;
        digitalProductPayload.pages = productData.pages ? parseInt(productData.pages) : null;
        if (productData.format === 'Both' && productData.ebookPrice) {
          digitalProductPayload.ebook_price = parseFloat(productData.ebookPrice);
        }
      } else if (productType === 'course') {
        digitalProductPayload.duration = productData.duration || null;
        digitalProductPayload.lessons = productData.lessons ? parseInt(productData.lessons) : null;
        digitalProductPayload.level = productData.level || 'Beginner';
        digitalProductPayload.syllabus = productData.syllabus || null;
      } else if (productType === 'service') {
        digitalProductPayload.delivery_time = productData.deliveryTime || null;
        digitalProductPayload.revisions = productData.revisions || null;
        digitalProductPayload.requirements = productData.requirements || null;
      } else if (productType === 'subscription') {
        digitalProductPayload.billing_cycle = productData.billingCycle || 'monthly';
        digitalProductPayload.download_limit = productData.downloads || null;
        digitalProductPayload.total_assets = productData.assets || null;
      }

      console.log('📦 Creating digital product in database...', digitalProductPayload);
      toast.info('Saving product to database...', { duration: 2000 });
      
      const dbStartTime = Date.now();
      
      // Insert into digital_products table using Supabase client with timeout
      const insertPromise = supabase
        .from('digital_products')
        .insert([digitalProductPayload])
        .select()
        .single();
      
      const insertTimeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database insert timeout after 15 seconds')), 15000)
      );
      
      const { data, error } = await Promise.race([
        insertPromise,
        insertTimeoutPromise
      ]) as any;
      
      const dbTime = Date.now() - dbStartTime;
      console.log(`⏱️ Database insert completed in ${dbTime}ms`);

      if (error) {
        console.error('❌ Database error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        
        // Check if it's an RLS policy error
        if (error.message && error.message.includes('row-level security')) {
          throw new Error('Permission denied: Your account must be verified to upload digital products. Please contact support if you believe this is an error.');
        }
        
        // Check for column-related errors
        if (error.message && error.message.includes('column')) {
          throw new Error(`Database schema error: ${error.message}. Please contact support.`);
        }
        
        throw new Error(error.message || 'Failed to create digital product');
      }
      
      console.log('✅ Digital product saved to database:', data);
      toast.success('Product submitted! It will appear in the marketplace after admin approval (usually 24-48 hours).', { duration: 5000 });
      
      // Update user role if needed
      if (!user.isBookSeller) {
        console.log('📝 Updating user role to include book seller...');
        const roleUpdateResult = await supabase
          .from('users')
          .update({ is_book_seller: true })
          .eq('id', user.id);
        
        if (roleUpdateResult.error) {
          console.error('⚠️ Failed to update user role:', roleUpdateResult.error);
        } else {
          console.log('✅ User role updated successfully');
        }
        
        // Refresh user data from database to get updated role
        console.log('🔄 Refreshing user data...');
        await refreshUser();
      }
      
      console.log('🏁 Digital product publish process complete!');
      console.log('⏱️ Total time:', Date.now() - startTime, 'ms');
      
      setTimeout(() => {
        onPageChange('dashboard');
      }, 2000);
    } catch (error: any) {
      console.error('❌ Error publishing product:', error);
      console.error('Error stack:', error.stack);
      
      const errorMessage = error?.message || 'Failed to publish product. Please try again.';
      console.error('User-facing error message:', errorMessage);
      
      toast.error(errorMessage, { duration: 5000 });
    } finally {
      setLoading(false);
      console.log('🔓 Upload lock released');
    }
  };

  const categories = {
    book: ['Fiction', 'Non-Fiction', 'Business', 'Biography', 'Poetry', 'Self-Help', 'Science', 'History'],
    course: ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Photography', 'Music', 'Language'],
    service: ['Design', 'Writing', 'Programming', 'Consulting', 'Marketing', 'Translation', 'Video Editing', 'Audio Production'],
    subscription: ['Photography', 'Design', 'Templates', 'Music', 'Fonts', 'Graphics', 'Videos', 'Software']
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => onPageChange('digital-products')}
              className="text-gray-600"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-[#2d5016]">Publish Digital Product</h1>
              <p className="text-gray-600">Share your knowledge and services with the world</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Product Type Selection */}
          {step === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>What are you selling?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card 
                    className="cursor-pointer hover:border-[#2d5016] transition-colors"
                    onClick={() => { setProductType('book'); setStep(1); }}
                  >
                    <CardContent className="p-6 text-center">
                      <BookOpen className="h-12 w-12 text-[#2d5016] mx-auto mb-3" />
                      <h3 className="font-semibold mb-2">Books & eBooks</h3>
                      <p className="text-sm text-gray-600">Digital or physical books</p>
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:border-blue-600 transition-colors"
                    onClick={() => { setProductType('course'); setStep(1); }}
                  >
                    <CardContent className="p-6 text-center">
                      <GraduationCap className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                      <h3 className="font-semibold mb-2">Online Courses</h3>
                      <p className="text-sm text-gray-600">Video courses & tutorials</p>
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:border-purple-600 transition-colors"
                    onClick={() => { setProductType('service'); setStep(1); }}
                  >
                    <CardContent className="p-6 text-center">
                      <Briefcase className="h-12 w-12 text-purple-600 mx-auto mb-3" />
                      <h3 className="font-semibold mb-2">Digital Services</h3>
                      <p className="text-sm text-gray-600">Design, writing, consulting</p>
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:border-orange-600 transition-colors"
                    onClick={() => { setProductType('subscription'); setStep(1); }}
                  >
                    <CardContent className="p-6 text-center">
                      <Repeat className="h-12 w-12 text-orange-600 mx-auto mb-3" />
                      <h3 className="font-semibold mb-2">Subscriptions</h3>
                      <p className="text-sm text-gray-600">Recurring access to content</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          )}

          {step >= 1 && (
            <>
              {/* Progress Steps */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-[#2d5016]' : 'text-gray-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-[#2d5016] text-white' : 'bg-gray-200'}`}>
                      {step > 1 ? <CheckCircle className="h-5 w-5" /> : '1'}
                    </div>
                    <span className="text-sm font-medium hidden md:inline">Details</span>
                  </div>
                  <div className="flex-1 h-1 mx-2 bg-gray-200">
                    <div className={`h-full ${step >= 2 ? 'bg-[#2d5016]' : 'bg-gray-200'}`} style={{ width: step >= 2 ? '100%' : '0%' }}></div>
                  </div>
                  <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-[#2d5016]' : 'text-gray-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-[#2d5016] text-white' : 'bg-gray-200'}`}>
                      {step > 2 ? <CheckCircle className="h-5 w-5" /> : '2'}
                    </div>
                    <span className="text-sm font-medium hidden md:inline">Pricing</span>
                  </div>
                  <div className="flex-1 h-1 mx-2 bg-gray-200">
                    <div className={`h-full ${step >= 3 ? 'bg-[#2d5016]' : 'bg-gray-200'}`} style={{ width: step >= 3 ? '100%' : '0%' }}></div>
                  </div>
                  <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-[#2d5016]' : 'text-gray-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-[#2d5016] text-white' : 'bg-gray-200'}`}>
                      3
                    </div>
                    <span className="text-sm font-medium hidden md:inline">Upload</span>
                  </div>
                </div>
              </div>

              {/* Step 1: Product Details */}
              {step === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="h-5 w-5 text-[#2d5016]" />
                      <span>{productType.charAt(0).toUpperCase() + productType.slice(1)} Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title *</Label>
                        <Input
                          id="title"
                          value={productData.title}
                          onChange={(e) => handleInputChange('title', e.target.value)}
                          placeholder={`Enter ${productType} title`}
                          className="rounded-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="author">
                          {productType === 'book' ? 'Author' : productType === 'course' ? 'Instructor' : 'Provider'} *
                        </Label>
                        <Input
                          id="author"
                          value={productData.author}
                          onChange={(e) => handleInputChange('author', e.target.value)}
                          placeholder="Enter name"
                          className="rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select value={productData.category} onValueChange={(value) => handleInputChange('category', value)}>
                        <SelectTrigger className="rounded-lg">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories[productType].map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={productData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder={`Provide a compelling description of your ${productType}...`}
                        rows={5}
                        className="rounded-lg resize-none"
                      />
                      <p className="text-xs text-gray-500">{productData.description.length}/500 characters</p>
                    </div>

                    {/* Type-specific fields */}
                    {productType === 'course' && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="duration">Duration (hours)</Label>
                          <Input
                            id="duration"
                            value={productData.duration}
                            onChange={(e) => handleInputChange('duration', e.target.value)}
                            placeholder="12"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lessons">Number of Lessons</Label>
                          <Input
                            id="lessons"
                            type="number"
                            value={productData.lessons}
                            onChange={(e) => handleInputChange('lessons', e.target.value)}
                            placeholder="50"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="level">Level</Label>
                          <Select value={productData.level} onValueChange={(value) => handleInputChange('level', value)}>
                            <SelectTrigger className="rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Beginner">Beginner</SelectItem>
                              <SelectItem value="Intermediate">Intermediate</SelectItem>
                              <SelectItem value="Advanced">Advanced</SelectItem>
                              <SelectItem value="All Levels">All Levels</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {productType === 'service' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="deliveryTime">Delivery Time</Label>
                          <Input
                            id="deliveryTime"
                            value={productData.deliveryTime}
                            onChange={(e) => handleInputChange('deliveryTime', e.target.value)}
                            placeholder="3-5 days"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="revisions">Revisions Included</Label>
                          <Input
                            id="revisions"
                            value={productData.revisions}
                            onChange={(e) => handleInputChange('revisions', e.target.value)}
                            placeholder="3 revisions"
                            className="rounded-lg"
                          />
                        </div>
                      </div>
                    )}

                    {productType === 'subscription' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="downloads">Download Limit</Label>
                          <Input
                            id="downloads"
                            value={productData.downloads}
                            onChange={(e) => handleInputChange('downloads', e.target.value)}
                            placeholder="Unlimited"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="assets">Total Assets</Label>
                          <Input
                            id="assets"
                            value={productData.assets}
                            onChange={(e) => handleInputChange('assets', e.target.value)}
                            placeholder="10,000+ photos"
                            className="rounded-lg"
                          />
                        </div>
                      </div>
                    )}

                    {productType === 'book' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="isbn">ISBN (Optional)</Label>
                          <Input
                            id="isbn"
                            value={productData.isbn}
                            onChange={(e) => handleInputChange('isbn', e.target.value)}
                            placeholder="978-0-123456-78-9"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pages">Number of Pages</Label>
                          <Input
                            id="pages"
                            type="number"
                            value={productData.pages}
                            onChange={(e) => handleInputChange('pages', e.target.value)}
                            placeholder="250"
                            className="rounded-lg"
                          />
                        </div>
                      </div>
                    )}

                    {/* External Link Field - For all digital product types */}
                    {(productType === 'course' || productType === 'book' || productType === 'subscription') && (
                      <div className="space-y-2 border-t pt-4">
                        <Label htmlFor="externalLink" className="flex items-center gap-2">
                          <span>Course / Digital Product Link (URL)</span>
                          <Info className="h-4 w-4 text-gray-400" />
                        </Label>
                        <Input
                          id="externalLink"
                          type="url"
                          value={productData.externalLink}
                          onChange={(e) => handleInputChange('externalLink', e.target.value)}
                          placeholder="https://your-course-platform.com/your-course"
                          className="rounded-lg"
                        />
                        <p className="text-xs text-gray-500">
                          💡 Paste the link to your online course, document, template, or hosted digital file. 
                          Buyers will receive access to this link after purchase.
                        </p>
                        {productData.externalLink && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
                            <p className="text-xs text-blue-800 font-medium mb-1">Preview:</p>
                            <a 
                              href={productData.externalLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline break-all"
                            >
                              {productData.externalLink}
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <Button onClick={() => setStep(2)} className="bg-[#2d5016] hover:bg-[#1f3810]">
                        Continue to Pricing
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Pricing */}
              {step === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-[#2d5016]" />
                      <span>Pricing</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {productType === 'book' && (
                      <div className="space-y-4">
                        <Label>Select Book Format *</Label>
                        <RadioGroup value={productData.format} onValueChange={(value) => handleInputChange('format', value)}>
                          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                            <RadioGroupItem value="Hardcopy" id="hardcopy" />
                            <Label htmlFor="hardcopy" className="cursor-pointer">Hardcopy (Physical Book)</Label>
                          </div>
                          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                            <RadioGroupItem value="eBook" id="ebook" />
                            <Label htmlFor="ebook" className="cursor-pointer">eBook (Digital Download)</Label>
                          </div>
                          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                            <RadioGroupItem value="Both" id="both" />
                            <Label htmlFor="both" className="cursor-pointer">Both Hardcopy & eBook</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}

                    {productType === 'subscription' && (
                      <div className="space-y-4">
                        <Label>Billing Cycle *</Label>
                        <RadioGroup value={productData.billingCycle} onValueChange={(value) => handleInputChange('billingCycle', value)}>
                          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                            <RadioGroupItem value="monthly" id="monthly" />
                            <Label htmlFor="monthly" className="cursor-pointer">Monthly</Label>
                          </div>
                          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                            <RadioGroupItem value="yearly" id="yearly" />
                            <Label htmlFor="yearly" className="cursor-pointer">Yearly (Recommended)</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="price">Price (USD) *</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        value={productData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                        placeholder="29.99"
                        className="rounded-lg"
                      />
                      <p className="text-xs text-gray-500">
                        {productType === 'book' ? 'Recommended: $5-$30' : 
                         productType === 'course' ? 'Recommended: $20-$200' :
                         productType === 'service' ? 'Recommended: $50-$500' :
                         'Recommended: $10-$100/month'}
                      </p>
                    </div>

                    {productData.format === 'Both' && (
                      <div className="space-y-2">
                        <Label htmlFor="ebookPrice">eBook Price (USD) *</Label>
                        <Input
                          id="ebookPrice"
                          type="number"
                          step="0.01"
                          value={productData.ebookPrice}
                          onChange={(e) => handleInputChange('ebookPrice', e.target.value)}
                          placeholder="9.99"
                          className="rounded-lg"
                        />
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-800">
                          <p className="font-medium mb-2">Platform Commission Structure</p>
                          <div className="space-y-1">
                            <p>• <strong>3.5%</strong> of the sale price</p>
                            <p>• <strong>+ ₦200</strong> (or equivalent) per transaction</p>
                            <p className="mt-2 pt-2 border-t border-blue-300">
                              Payments are held securely until delivery/download confirmation.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(1)}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>
                      <Button onClick={() => setStep(3)} className="bg-[#2d5016] hover:bg-[#1f3810]">
                        Continue to Upload
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Upload & Review */}
              {step === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Upload className="h-5 w-5 text-[#2d5016]" />
                      <span>Upload Files & Review</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="coverImage">Cover Image *</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#2d5016] transition-colors">
                          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <Input
                            id="coverImage"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange('coverImage', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <Label htmlFor="coverImage" className="cursor-pointer">
                            <span className="text-sm text-gray-600">
                              {productData.coverImage ? productData.coverImage.name : 'Click to upload cover image (JPG, PNG)'}
                            </span>
                          </Label>
                        </div>
                      </div>

                      {(productType === 'book' || productType === 'course') && (
                        <div className="space-y-2">
                          <Label htmlFor="contentFile">
                            {productType === 'book' ? 'eBook File (PDF, EPUB)' : 'Course Video/Files'} *
                          </Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-600 transition-colors">
                            <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            <Input
                              id="contentFile"
                              type="file"
                              accept={productType === 'book' ? '.pdf,.epub' : 'video/*'}
                              onChange={(e) => handleFileChange('videoFile', e.target.files?.[0] || null)}
                              className="hidden"
                            />
                            <Label htmlFor="contentFile" className="cursor-pointer">
                              <span className="text-sm text-gray-600">
                                {productData.videoFile ? productData.videoFile.name : `Click to upload ${productType === 'book' ? 'eBook' : 'course content'}`}
                              </span>
                            </Label>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6 space-y-3">
                      <h3 className="font-semibold">Review Your Submission</h3>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-gray-500">Type</p>
                          <p className="font-medium">{productType}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Title</p>
                          <p className="font-medium">{productData.title || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Category</p>
                          <p className="font-medium">{productData.category || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Price</p>
                          <p className="font-medium">${productData.price || '0.00'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <Checkbox
                        id="terms"
                        checked={productData.termsAccepted}
                        onCheckedChange={(checked) => handleInputChange('termsAccepted', checked)}
                      />
                      <Label htmlFor="terms" className="text-sm cursor-pointer">
                        I confirm that I own the rights to this {productType} and agree to TradePassport's Terms of Service and Publishing Guidelines.
                      </Label>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setStep(2)}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>
                      <Button 
                        onClick={handleSubmit} 
                        disabled={loading || !productData.termsAccepted}
                        className="bg-[#2d5016] hover:bg-[#1f3810]"
                      >
                        {loading ? (
                          <div className="flex items-center space-x-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Publishing...</span>
                          </div>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Publish {productType.charAt(0).toUpperCase() + productType.slice(1)}
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Initial type selection step */}
          {step === 0 || (
            <div className="mt-6 text-center">
              <Button
                variant="outline"
                onClick={() => setStep(0)}
                className="text-gray-600"
              >
                Change Product Type
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}