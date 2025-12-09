import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { SimpleLogo } from './SimpleLogo';
import { TransactionMonitor } from './TransactionMonitor';
import { SellerPayments } from './SellerPayments';
import { AdminBankAccounts } from './AdminBankAccounts';
import { AdminOrders } from './AdminOrders';
import { AdminPlatformProducts } from './AdminPlatformProducts';
import { ErrorBoundary } from './ErrorBoundary';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { 
  AlertCircle, CheckCircle, XCircle, RefreshCw, Server, Eye, 
  Package, Loader2, BookOpen, GraduationCap, Briefcase, DollarSign, CreditCard, Database, Building2, ShoppingBag
} from 'lucide-react';
import { toast } from 'sonner';
import { adminAPI } from '../lib/api';
import { initializeBackend, testBackendConnection } from '../lib/backendUtils';
import { AdminContentManager } from './AdminContentManager';
import { SupabaseRLSChecker } from './SupabaseRLSChecker';
import { StorageBucketChecker } from './StorageBucketChecker';
import { QuickStorageTest } from './QuickStorageTest';
import { BucketConfigChecker } from './BucketConfigChecker';
import { BucketFixGuide } from './BucketFixGuide';
import { DatabaseDebugger } from './DatabaseDebugger';
import { Sparkles } from 'lucide-react';

interface AdminPanelProps {
  onPageChange: (page: string) => void;
}

export function AdminPanel({ onPageChange }: AdminPanelProps) {
  const { user } = useAuth();
  const [renderError, setRenderError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [pendingProducts, setPendingProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Verification documents state
  const [loadingVerifications, setLoadingVerifications] = useState(false);
  const [pendingVerifications, setPendingVerifications] = useState<any[]>([]);
  const [selectedVerification, setSelectedVerification] = useState<any>(null);
  const [showRejectVerificationDialog, setShowRejectVerificationDialog] = useState(false);
  const [verificationRejectionReason, setVerificationRejectionReason] = useState('');
  
  // Load admin data on mount - MUST be before any conditional returns to avoid hooks violations
  useEffect(() => {
    if (!user?.isAdmin) {
      console.log('🔍 AdminPanel: User is not admin, skipping data load');
      return;
    }
    
    const loadData = async () => {
      try {
        console.log('🔍 AdminPanel: Loading admin data...');
        await loadPendingProducts();
        await loadPendingVerifications();
      } catch (error) {
        console.error('❌ Error loading admin data:', error);
      }
    };
    loadData();
  }, [user?.isAdmin]);
  
  // Check if user is admin
  if (!user?.isAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-12">
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You do not have permission to access the admin panel.
            </p>
            <p className="text-sm text-gray-500">
              Only administrators can approve or reject products.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const loadPendingProducts = async () => {
    setLoadingProducts(true);
    setMessage('');
    setStatus('idle');
    
    try {
      console.log('🔄 Loading pending products from Supabase database...');
      
      const result = await adminAPI.getPendingProducts();
      const products = result.products || [];
      console.log('✅ Loaded pending products:', products);
      console.log('📊 Products structure check:', products.map(p => ({
        id: p?.id,
        name: p?.name,
        title: p?.title,
        productType: p?.productType,
        hasAllFields: !!(p?.id && (p?.name || p?.title))
      })));
      
      setPendingProducts(products);
      setMessage(`✅ Loaded ${products.length} pending products from database`);
      setStatus('success');
    } catch (error) {
      console.error('❌ Failed to load pending products:', error);
      setMessage('❌ Failed to connect to database. Please ensure Supabase is properly configured.');
      setStatus('error');
      setPendingProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadPendingVerifications = async () => {
    setLoadingVerifications(true);
    
    try {
      console.log('🔄 Loading pending verification documents from Supabase database...');
      
      const result = await adminAPI.getPendingVerifications();
      const verifications = result.verifications || [];
      console.log('✅ Loaded pending verification documents:', verifications);
      console.log('📊 Raw verification data:', JSON.stringify(verifications, null, 2));
      console.log('📊 Verification structure check:', verifications.map(v => ({
        id: v?.id,
        user_id: v?.user_id,
        document_type: v?.document_type,
        document_url: v?.document_url,
        document_path: v?.document_path,
        uploaded_at: v?.uploaded_at,
        hasAllFields: !!(v?.id && v?.user_id),
        hasDocumentUrl: !!v?.document_url
      })));
      
      setPendingVerifications(verifications);
    } catch (error) {
      console.error('❌ Failed to load pending verification documents:', error);
      setPendingVerifications([]);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleInitialize = async () => {
    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      await initializeBackend();
      setStatus('success');
      setMessage('Backend initialized successfully! Your TradePassport app is ready to use.');
    } catch (error) {
      setStatus('error');
      setMessage(`Failed to initialize: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async () => {
    setLoading(true);
    try {
      const connected = await testBackendConnection();
      setBackendConnected(connected);
      if (connected) {
        setMessage('✅ Backend connection successful!');
        setStatus('success');
      } else {
        setMessage('❌ Backend connection failed');
        setStatus('error');
      }
    } catch (error) {
      setBackendConnected(false);
      setMessage('❌ Connection test failed');
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (productId: string, isDigitalProduct: boolean = false) => {
    setLoadingProducts(true);
    try {
      await adminAPI.approveProduct(productId, isDigitalProduct);
      toast.success('Product approved successfully!');
      await loadPendingProducts();
    } catch (error) {
      toast.error('Failed to approve product');
      console.error('Error approving product:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleRejectClick = (product: any) => {
    setSelectedProduct(product);
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedProduct || !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setLoadingProducts(true);
    try {
      await adminAPI.rejectProduct(
        selectedProduct.id, 
        rejectionReason, 
        selectedProduct.isDigitalProduct || false
      );
      toast.success('Product rejected successfully');
      setShowRejectDialog(false);
      setRejectionReason('');
      setSelectedProduct(null);
      await loadPendingProducts();
    } catch (error) {
      toast.error('Failed to reject product');
      console.error('Error rejecting product:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const getProductTypeIcon = (productType: string) => {
    switch (productType) {
      case 'marketplace':
        return <Package className="h-4 w-4" />;
      case 'book':
        return <BookOpen className="h-4 w-4" />;
      case 'course':
        return <GraduationCap className="h-4 w-4" />;
      case 'service':
      case 'subscription':
        return <Briefcase className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getProductTypeBadgeColor = (productType: string) => {
    switch (productType) {
      case 'marketplace':
        return 'bg-blue-100 text-blue-800';
      case 'book':
        return 'bg-purple-100 text-purple-800';
      case 'course':
        return 'bg-green-100 text-green-800';
      case 'service':
        return 'bg-orange-100 text-orange-800';
      case 'subscription':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Verification handlers
  const handleApproveVerification = async (verificationId: string) => {
    setLoadingVerifications(true);
    try {
      await adminAPI.approveVerification(verificationId, user?.id || '');
      toast.success('Seller verification approved successfully!');
      await loadPendingVerifications();
    } catch (error) {
      toast.error('Failed to approve verification');
      console.error('Error approving verification:', error);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleRejectVerificationClick = (verification: any) => {
    setSelectedVerification(verification);
    setShowRejectVerificationDialog(true);
  };

  const handleRejectVerificationConfirm = async () => {
    if (!selectedVerification || !verificationRejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setLoadingVerifications(true);
    try {
      await adminAPI.rejectVerification(
        selectedVerification.id,
        verificationRejectionReason,
        user?.id || ''
      );
      toast.success('Seller verification rejected');
      setShowRejectVerificationDialog(false);
      setVerificationRejectionReason('');
      setSelectedVerification(null);
      await loadPendingVerifications();
    } catch (error) {
      toast.error('Failed to reject verification');
      console.error('Error rejecting verification:', error);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const marketplaceProducts = (pendingProducts || []).filter(p => p && p.productType === 'marketplace');
  const digitalProducts = (pendingProducts || []).filter(p => p && p.productType !== 'marketplace');

  if (renderError) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <Card className="border-red-500">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-semibold mb-2">Admin Panel Error</h2>
              <p className="text-gray-600 mb-4">{renderError}</p>
              <Button onClick={() => {
                setRenderError(null);
                setPendingProducts([]);
                setPendingVerifications([]);
              }}>
                Reset Panel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header with Logo */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <SimpleLogo variant="full" size="lg" />
        </div>
        <p className="text-gray-600">Admin Panel - Backend Management & Product Approval</p>
      </div>

      <Tabs defaultValue="approval" className="w-full">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="platform">
            <Sparkles className="h-4 w-4 mr-2" />
            Platform
          </TabsTrigger>
          <TabsTrigger value="approval">
            <Package className="h-4 w-4 mr-2" />
            Product Approval
            {pendingProducts.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pendingProducts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="verifications">
            <CheckCircle className="h-4 w-4 mr-2" />
            Seller Verifications
            {pendingVerifications.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pendingVerifications.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="transactions">
            <CreditCard className="h-4 w-4 mr-2" />
            Transactions
          </TabsTrigger>
          <TabsTrigger value="payments">
            <DollarSign className="h-4 w-4 mr-2" />
            Seller Payments
          </TabsTrigger>
          <TabsTrigger value="bankaccounts">
            <Building2 className="h-4 w-4 mr-2" />
            Bank Accounts
          </TabsTrigger>
          <TabsTrigger value="orders">
            <ShoppingBag className="h-4 w-4 mr-2" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="content">
            <Eye className="h-4 w-4 mr-2" />
            Content Manager
          </TabsTrigger>
          <TabsTrigger value="system">
            <Server className="h-4 w-4 mr-2" />
            System
          </TabsTrigger>
          <TabsTrigger value="debug">
            <Database className="h-4 w-4 mr-2" />
            Debug
          </TabsTrigger>
        </TabsList>

        {/* Platform Products Tab */}
        <TabsContent value="platform">
          <AdminPlatformProducts />
        </TabsContent>

        {/* Product Approval Tab */}
        <TabsContent value="approval" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  <span>Pending Product Approvals</span>
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      // Debug: Check database directly
                      const { supabase } = await import('../lib/supabaseClient');
                      
                      const { data: allProducts, count: allCount } = await supabase
                        .from('products')
                        .select('*', { count: 'exact' });
                      
                      const { data: pendingOnly } = await supabase
                        .from('products')
                        .select('*')
                        .eq('status', 'pending');
                      
                      const { data: allDigital, count: digitalCount } = await supabase
                        .from('digital_products')
                        .select('*', { count: 'exact' });
                      
                      const { data: pendingDigital } = await supabase
                        .from('digital_products')
                        .select('*')
                        .eq('status', 'pending');
                      
                      console.log('🔍 DATABASE CHECK:');
                      console.log('Total products:', allCount);
                      console.log('Pending products:', pendingOnly?.length);
                      console.log('Total digital:', digitalCount);
                      console.log('Pending digital:', pendingDigital?.length);
                      console.log('All products:', allProducts);
                      console.log('Pending products data:', pendingOnly);
                      
                      alert(`Database Check:\n\nMarketplace:\n  Total: ${allCount}\n  Pending: ${pendingOnly?.length || 0}\n\nDigital:\n  Total: ${digitalCount}\n  Pending: ${pendingDigital?.length || 0}\n\nCheck console for full details.`);
                    }}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Debug DB
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadPendingProducts}
                    disabled={loadingProducts}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loadingProducts ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Backend Status Banner */}
              {message && (
                <div className={`mb-4 p-3 rounded-lg ${status === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  {message}
                </div>
              )}
              
              {loadingProducts ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2d5016]" />
                </div>
              ) : pendingProducts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>No pending products to review</p>
                  <p className="text-sm mt-2">All products have been reviewed!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Marketplace Products */}
                  {marketplaceProducts.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Package className="h-4 w-4 mr-2 text-blue-600" />
                        Marketplace Products ({marketplaceProducts.length})
                      </h3>
                      <div className="space-y-3">
                        {marketplaceProducts.map((product) => (
                          <Card key={product.id} className="border-l-4 border-l-blue-500">
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-start space-x-4">
                                    {product.image && (
                                      <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-20 h-20 object-cover rounded"
                                      />
                                    )}
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2 mb-1">
                                        <h4 className="font-semibold">{product?.name || product?.title || 'Unnamed Product'}</h4>
                                        {product?.productType && (
                                          <Badge className={getProductTypeBadgeColor(product.productType)}>
                                            {product.productType}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-gray-600 mb-2">
                                        {product?.description?.substring(0, 150) || 'No description'}
                                        {(product?.description?.length || 0) > 150 ? '...' : ''}
                                      </p>
                                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                                        <span>Seller: {product?.seller || product?.sellerName || 'Unknown'}</span>
                                        <span>•</span>
                                        <span>Price: ${product?.price || '0'}</span>
                                        {product?.category && (
                                          <>
                                            <span>•</span>
                                            <span>Category: {product.category}</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex space-x-2 ml-4">
                                  <Button
                                    size="sm"
                                    onClick={() => product?.id && handleApprove(product.id, false)}
                                    className="bg-green-600 hover:bg-green-700"
                                    disabled={loadingProducts || !product?.id}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleRejectClick(product)}
                                    disabled={loadingProducts}
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Digital Products */}
                  {digitalProducts.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <BookOpen className="h-4 w-4 mr-2 text-purple-600" />
                        Digital Products ({digitalProducts.length})
                      </h3>
                      <div className="space-y-3">
                        {digitalProducts.map((product) => (
                          <Card key={product.id} className="border-l-4 border-l-purple-500">
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-start space-x-4">
                                    {product.coverImage && (
                                      <img
                                        src={product.coverImage}
                                        alt={product.title}
                                        className="w-20 h-20 object-cover rounded"
                                      />
                                    )}
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2 mb-1">
                                        <h4 className="font-semibold">{product?.title || 'Unnamed Product'}</h4>
                                        {product?.productType && (
                                          <Badge className={getProductTypeBadgeColor(product.productType)}>
                                            {product.productType}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-gray-600 mb-2">
                                        {product?.description?.substring(0, 150) || 'No description'}
                                        {(product?.description?.length || 0) > 150 ? '...' : ''}
                                      </p>
                                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                                        <span>Author: {product?.author || product?.sellerName || 'Unknown'}</span>
                                        <span>•</span>
                                        <span>Price: ${product?.price || '0'}</span>
                                        {product?.category && (
                                          <>
                                            <span>•</span>
                                            <span>Category: {product.category}</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex space-x-2 ml-4">
                                  <Button
                                    size="sm"
                                    onClick={() => handleApprove(product.id, true)}
                                    className="bg-green-600 hover:bg-green-700"
                                    disabled={loadingProducts}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleRejectClick(product)}
                                    disabled={loadingProducts}
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Seller Verifications Tab */}
        <TabsContent value="verifications" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                  <span>Pending Seller Verifications</span>
                </CardTitle>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        setLoadingVerifications(true);
                        console.log('🔍 DIRECT DATABASE CHECK - Bypassing API...');
                        
                        // Direct Supabase query
                        const { supabase } = await import('../lib/supabaseClient');
                        const { data: directData, error: directError } = await supabase
                          .from('seller_verification_documents')
                          .select('*')
                          .order('uploaded_at', { ascending: false });
                        
                        console.log('📋 DIRECT QUERY RESULT:');
                        console.log('  - Error:', directError);
                        console.log('  - Data:', directData);
                        console.log('  - Count:', directData?.length || 0);
                        
                        if (directError) {
                          console.error('❌ Direct query error:', directError);
                          alert(`Database Error: ${directError.message}\n\nThis might mean the table doesn't exist or there's a permissions issue.`);
                        } else {
                          console.log('📊 Documents by status:', {
                            pending: directData?.filter((d: any) => d.status === 'pending').length || 0,
                            approved: directData?.filter((d: any) => d.status === 'approved').length || 0,
                            rejected: directData?.filter((d: any) => d.status === 'rejected').length || 0,
                          });
                          alert(`Direct Database Check:\n\nTotal: ${directData?.length || 0} documents\nPending: ${directData?.filter((d: any) => d.status === 'pending').length || 0}\n\nCheck console for full details.`);
                        }
                        
                        // Also try the API
                        console.log('\n🔍 API CHECK...');
                        const allDocs = await adminAPI.getAllVerifications();
                        console.log('📋 API RESULT:', allDocs);
                        console.log('📊 API Count:', allDocs?.length || 0);
                      } catch (error) {
                        console.error('❌ Error during check:', error);
                        alert(`Error: ${error}\n\nCheck console for details.`);
                      } finally {
                        setLoadingVerifications(false);
                      }
                    }}
                    disabled={loadingVerifications}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Database Check
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadPendingVerifications}
                    disabled={loadingVerifications}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loadingVerifications ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingVerifications ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2d5016]" />
                </div>
              ) : pendingVerifications.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-700 font-semibold mb-2">No pending seller verifications found</p>
                  <p className="text-sm text-gray-500 mb-4">
                    This could mean all verifications have been reviewed, or no documents have been submitted yet.
                  </p>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto text-left">
                    <p className="text-sm text-blue-800 mb-2 font-semibold">Troubleshooting:</p>
                    <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                      <li>Click "Debug: View All" to see all documents in the database</li>
                      <li>Check if documents were saved with status "pending"</li>
                      <li>Verify the seller_verification_documents table exists</li>
                      <li>Check browser console for any API errors</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {(pendingVerifications || []).filter(v => v && v.id).map((verification) => (
                    <Card key={verification.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="space-y-4">
                          {/* Verification Info */}
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="space-y-3">
                                <div className="flex items-center space-x-4 text-sm">
                                  <span className="font-semibold">User ID:</span>
                                  <span className="text-gray-600">{verification.user_id || 'N/A'}</span>
                                </div>
                                <div className="flex items-center space-x-4 text-sm">
                                  <span className="font-semibold">Document Type:</span>
                                  <Badge>{verification.document_type || 'ID Document'}</Badge>
                                </div>
                                <div className="flex items-center space-x-4 text-sm">
                                  <span className="font-semibold">Submitted:</span>
                                  <span className="text-gray-600">
                                    {verification.uploaded_at ? new Date(verification.uploaded_at).toLocaleDateString() : 'N/A'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2 ml-4">
                              <Button
                                size="sm"
                                onClick={() => handleApproveVerification(verification.id)}
                                className="bg-green-600 hover:bg-green-700"
                                disabled={loadingVerifications}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectVerificationClick(verification)}
                                disabled={loadingVerifications}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </div>

                          {/* Document Preview */}
                          {verification.document_url && (
                            <div className="border-t pt-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-semibold text-sm">Document Preview</h4>
                                <a
                                  href={verification.document_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                                  onClick={() => {
                                    console.log('🔍 Opening document URL:', verification.document_url);
                                    console.log('📂 Storage path:', verification.storage_path);
                                    console.log('📄 Full verification object:', verification);
                                  }}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  Open in New Tab
                                </a>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-auto">
                                {verification.document_url.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                  <img
                                    src={verification.document_url}
                                    alt="Verification Document"
                                    className="max-w-full h-auto rounded border"
                                  />
                                ) : verification.document_url.toLowerCase().match(/\.pdf$/i) ? (
                                  <iframe
                                    src={verification.document_url}
                                    className="w-full h-96 border rounded"
                                    title="Verification Document PDF"
                                  />
                                ) : (
                                  <div className="text-center py-8 text-gray-500">
                                    <p className="mb-2">Preview not available for this file type</p>
                                    <a
                                      href={verification.document_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-800 underline"
                                    >
                                      Download Document
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {!verification.document_url && (
                            <div className="border-t pt-4">
                              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                <div className="flex items-start space-x-3">
                                  <AlertCircle className="h-5 w-5 mt-0.5 text-yellow-600 flex-shrink-0" />
                                  <div className="flex-1">
                                    <p className="font-semibold text-sm text-yellow-800 mb-1">No Document URL Available</p>
                                    <p className="text-xs text-yellow-700 mb-2">
                                      The verification record exists but no document URL was found. This could mean:
                                    </p>
                                    <ul className="text-xs text-yellow-700 list-disc list-inside space-y-1">
                                      <li>The document upload failed or was incomplete</li>
                                      <li>The document_url field is empty in the database</li>
                                      <li>The storage bucket URL is not configured</li>
                                    </ul>
                                    {verification.document_path && (
                                      <p className="text-xs text-yellow-700 mt-2">
                                        <span className="font-semibold">Document Path:</span> {verification.document_path}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Manager Tab */}
        <TabsContent value="content">
          <AdminContentManager />
        </TabsContent>

        {/* Transaction Monitor Tab */}
        <TabsContent value="transactions">
          <ErrorBoundary fallbackMessage="The Transaction Monitor component encountered an error. Please check the console for details.">
            <TransactionMonitor />
          </ErrorBoundary>
        </TabsContent>

        {/* Seller Payments Tab */}
        <TabsContent value="payments">
          <ErrorBoundary fallbackMessage="The Seller Payments component encountered an error. Please check the console for details.">
            <SellerPayments />
          </ErrorBoundary>
        </TabsContent>

        {/* Bank Accounts Tab */}
        <TabsContent value="bankaccounts">
          <AdminBankAccounts />
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <AdminOrders />
        </TabsContent>

        {/* System Management Tab */}
        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5 text-[#2d5016]" />
                <span>TradePassport Backend</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-600">
                Use this panel to initialize your TradePassport backend and test the connection.
              </div>

              {/* Connection Status */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Server className="h-4 w-4" />
                  <span className="text-sm font-medium">Backend Status:</span>
                </div>
                <div className="flex items-center space-x-2">
                  {backendConnected === null ? (
                    <Badge variant="secondary">Unknown</Badge>
                  ) : backendConnected ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="h-3 w-3 mr-1" />
                      Disconnected
                    </Badge>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  onClick={testConnection}
                  disabled={loading}
                  variant="outline"
                  className="w-full"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Server className="h-4 w-4 mr-2" />
                  )}
                  Test Connection
                </Button>

                <Button
                  onClick={handleInitialize}
                  disabled={loading}
                  className="w-full bg-[#2d5016] hover:bg-[#1f3810]"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4 mr-2" />
                  )}
                  Initialize Backend
                </Button>
              </div>

              {/* Status Message */}
              {message && (
                <div className={`p-3 rounded-lg text-sm ${
                  status === 'success' 
                    ? 'bg-green-50 text-green-800 border border-green-200' 
                    : status === 'error'
                    ? 'bg-red-50 text-red-800 border border-red-200'
                    : 'bg-blue-50 text-blue-800 border border-blue-200'
                }`}>
                  {message}
                </div>
              )}

              {/* Instructions */}
              <div className="text-xs text-gray-500 space-y-1">
                <p><strong>Step 1:</strong> Test the backend connection</p>
                <p><strong>Step 2:</strong> Initialize with sample data (includes test pending products for approval)</p>
                <p><strong>Step 3:</strong> Check the "Product Approval" tab to see pending products</p>
                <p className="mt-2 text-[#2d5016]">
                  <strong>Note:</strong> New products from sellers will automatically appear in the approval queue with "pending" status.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Bucket Fix Guide - Shows the solution */}
          <div className="mt-4">
            <BucketFixGuide />
          </div>

          {/* Quick Storage Test */}
          <div className="mt-4">
            <QuickStorageTest />
          </div>

          {/* Bucket Config Checker */}
          <div className="mt-4">
            <BucketConfigChecker />
          </div>

          {/* Storage Bucket Checker */}
          <div className="mt-4">
            <StorageBucketChecker />
          </div>

          {/* RLS Policy Checker */}
          <div className="mt-4">
            <SupabaseRLSChecker />
          </div>

          {/* Quick Links */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-lg">Quick Access</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <button 
                  onClick={() => onPageChange('products')}
                  className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  📦 Browse Products
                </button>
                <button 
                  onClick={() => onPageChange('dashboard')}
                  className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  💼 Seller Dashboard
                </button>
                <button 
                  onClick={() => onPageChange('cart')}
                  className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  🛒 Shopping Cart
                </button>
                <button 
                  onClick={() => onPageChange('login')}
                  className="p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  👤 User Account
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Debug Tab */}
        <TabsContent value="debug">
          <DatabaseDebugger />
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Product</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this product. This will be sent to the seller.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button onClick={() => {
              setShowRejectDialog(false);
              setRejectionReason('');
              setSelectedProduct(null);
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleRejectConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Reject Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verification Rejection Dialog */}
      <Dialog open={showRejectVerificationDialog} onOpenChange={setShowRejectVerificationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Seller Verification</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this seller's verification. This will be sent to the seller.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Enter rejection reason..."
              value={verificationRejectionReason}
              onChange={(e) => setVerificationRejectionReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button onClick={() => {
              setShowRejectVerificationDialog(false);
              setVerificationRejectionReason('');
              setSelectedVerification(null);
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleRejectVerificationConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Reject Verification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}