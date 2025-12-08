import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  Package,
  Video,
  Headphones,
  FileText,
  Briefcase,
  Repeat,
  Clock,
  CheckCircle,
  ExternalLink,
  AlertCircle,
  Share2,
  Copy
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAuth } from '../lib/AuthContext';
import { CommissionCalculator } from './CommissionCalculator';
import { SellerVerificationAlert } from './SellerVerificationAlert';
import { SellerBankAccountSetup } from './SellerBankAccountSetup';
import { toast } from 'sonner@2.0.3';

interface BookSellerDashboardProps {
  onPageChange: (page: string, productId?: string) => void;
}

export function BookSellerDashboard({ onPageChange }: BookSellerDashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    // Fetch seller's digital products
    if (!user?.id) {
      console.log('❌ No user ID, cannot fetch products');
      setProducts([]);
      return;
    }

    try {
      console.log('📦 Fetching digital products for seller:', user.id);
      
      // Fetch directly from Supabase digital_products table
      const { supabase } = await import('../lib/supabaseClient');
      
      // Try both seller_id and publisher_id columns (different schemas use different names)
      const { data: dataWithSellerId, error: sellerError } = await supabase
        .from('digital_products')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });

      if (!sellerError && dataWithSellerId && dataWithSellerId.length > 0) {
        console.log('✅ Digital products fetched (seller_id):', dataWithSellerId);
        setProducts(dataWithSellerId || []);
        return;
      }

      // Try publisher_id if seller_id didn't work
      const { data: dataWithPublisherId, error: publisherError } = await supabase
        .from('digital_products')
        .select('*')
        .eq('publisher_id', user.id)
        .order('created_at', { ascending: false });

      if (!publisherError && dataWithPublisherId) {
        console.log('✅ Digital products fetched (publisher_id):', dataWithPublisherId);
        setProducts(dataWithPublisherId || []);
        return;
      }

      // If both failed, log errors
      if (sellerError || publisherError) {
        console.error('❌ Error fetching digital products:', {
          sellerError,
          publisherError
        });
      } else {
        console.log('ℹ️ No digital products found for this user');
      }
      
      setProducts([]);
      
    } catch (error) {
      console.error('❌ Unexpected error fetching digital products:', error);
      setProducts([]);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      console.log('🗑️ Deleting digital product:', productId);
      
      const { supabase } = await import('../lib/supabaseClient');
      
      const { error } = await supabase
        .from('digital_products')
        .delete()
        .eq('id', productId);
      
      if (error) {
        console.error('❌ Error deleting product:', error);
        toast.error('Failed to delete product');
        return;
      }
      
      console.log('✅ Product deleted successfully');
      toast.success('Product deleted successfully!');
      
      // Refresh products list
      await fetchProducts();
    } catch (error) {
      console.error('❌ Unexpected error deleting product:', error);
      toast.error('Failed to delete product');
    }
  };

  // Stats based on real data
  const stats = {
    totalRevenue: '$0',
    totalSales: 0,
    activeProducts: products.length,
    totalDownloads: 0,
    revenueChange: '+0%',
    salesChange: '+0%',
    productsChange: `+${products.length}`,
    downloadsChange: '+0%'
  };

  const recentOrders: any[] = [];

  const getProductIcon = (type: string) => {
    switch (type) {
      case 'book':
        return <BookOpen className="h-4 w-4" />;
      case 'course':
        return <Video className="h-4 w-4" />;
      case 'audio':
        return <Headphones className="h-4 w-4" />;
      case 'template':
        return <FileText className="h-4 w-4" />;
      case 'service':
        return <Briefcase className="h-4 w-4" />;
      case 'subscription':
        return <Repeat className="h-4 w-4" />;
      default:
        return <Download className="h-4 w-4" />;
    }
  };

  const getProductTypeName = (type: string) => {
    const typeMap: { [key: string]: string } = {
      book: 'Book',
      course: 'Course',
      audio: 'Audio',
      template: 'Template',
      service: 'Service',
      subscription: 'Subscription'
    };
    return typeMap[type] || 'Product';
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="h-8 w-8 text-[#2d5016]" />
              <Badge className="bg-green-100 text-green-800">{stats.revenueChange}</Badge>
            </div>
            <p className="text-sm text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-[#2d5016]">{stats.totalRevenue}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Download className="h-8 w-8 text-purple-600" />
              <Badge className="bg-purple-100 text-purple-800">{stats.downloadsChange}</Badge>
            </div>
            <p className="text-sm text-gray-600">Digital Downloads</p>
            <p className="text-2xl font-bold text-purple-600">{stats.totalDownloads}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Briefcase className="h-8 w-8 text-blue-600" />
              <Badge className="bg-blue-100 text-blue-800">New</Badge>
            </div>
            <p className="text-sm text-gray-600">Service Orders</p>
            <p className="text-2xl font-bold text-blue-600">0</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <FileText className="h-8 w-8 text-[#d2691e]" />
              <Badge className="bg-green-100 text-green-800">{stats.productsChange}</Badge>
            </div>
            <p className="text-sm text-gray-600">Active Products</p>
            <p className="text-2xl font-bold text-[#d2691e]">{stats.activeProducts}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => onPageChange('publish-digital-product')}
              className="bg-[#2d5016] hover:bg-[#1f3810] h-auto py-4"
            >
              <Plus className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Publish New Product</div>
                <div className="text-xs text-gray-200">Add a new digital product</div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4"
              onClick={() => setActiveTab('analytics')}
            >
              <TrendingUp className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">View Analytics</div>
                <div className="text-xs text-gray-600">Track your performance</div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4"
              onClick={() => setActiveTab('reviews')}
            >
              <Users className="h-5 w-5 mr-2" />
              <div className="text-left">
                <div className="font-semibold">Customer Reviews</div>
                <div className="text-xs text-gray-600">See what customers say</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Sales */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      {getProductIcon(order.productType)}
                      <p className="font-medium">{order.productTitle}</p>
                    </div>
                    <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                      <span>{order.buyer}</span>
                      <Badge variant="outline" className="text-xs">
                        {order.type}
                      </Badge>
                      <span>{new Date(order.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#2d5016]">${order.amount.toFixed(2)}</p>
                    <Badge className="bg-green-100 text-green-800">
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Commission Calculator */}
        <div className="lg:col-span-1">
          <CommissionCalculator isBook={true} />
        </div>
      </div>
    </div>
  );

  const renderMyProducts = () => {
    const productsToDisplay = products; // Use only real products from database
    const pendingProducts = productsToDisplay.filter(p => p.status === 'pending');
    const publishedProducts = productsToDisplay.filter(p => p.status === 'approved'); // Changed from 'published' || 'approved' to just 'approved' to match schema
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">My Digital Products</h3>
          <Button onClick={() => onPageChange('publish-digital-product')} className="bg-[#2d5016] hover:bg-[#1f3810]">
            <Plus className="h-4 w-4 mr-2" />
            Publish New Product
          </Button>
        </div>

        {productsToDisplay.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Download className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No products published yet</h3>
              <p className="text-gray-600 mb-6">Start publishing your digital products and reach customers worldwide</p>
              <Button onClick={() => onPageChange('publish-digital-product')} className="bg-[#2d5016] hover:bg-[#1f3810]">
                <Plus className="h-4 w-4 mr-2" />
                Publish Your First Product
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Approval Process Info */}
            {pendingProducts.length > 0 && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-1">Products Awaiting Approval</h4>
                      <p className="text-sm text-blue-800">
                        Your newly published digital products need to be approved by an admin before they appear in the marketplace. 
                        This usually takes 24-48 hours. You'll be notified once they're approved!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Pending Products Section */}
            {pendingProducts.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center text-orange-600">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending Approval ({pendingProducts.length})
                </h4>
                <div className="grid grid-cols-1 gap-4">
                  {pendingProducts.map((product) => (
                    <Card key={product.id} className="hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                          <ImageWithFallback
                            src={product.cover_image || product.coverImage || product.cover || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}
                            alt={product.title}
                            className="w-24 h-32 object-cover rounded"
                          />
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center space-x-2 mb-1">
                                  {getProductIcon(product.product_type || product.productType || product.type)}
                                  <Badge variant="outline" className="text-xs">
                                    {getProductTypeName(product.product_type || product.productType || product.type)}
                                  </Badge>
                                </div>
                                <h4 className="font-semibold text-lg">{product.title}</h4>
                                <p className="text-sm text-gray-600">by {product.author}</p>
                              </div>
                              <Badge className="bg-yellow-100 text-yellow-800">
                                Pending Approval
                              </Badge>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-3">
                              <p className="text-sm text-yellow-800">
                                <Clock className="h-4 w-4 inline mr-1" />
                                This product is awaiting admin approval before it can be published to the marketplace.
                              </p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                              <div>
                                <p className="text-xs text-gray-500">Price</p>
                                <p className="font-medium text-[#2d5016]">${product.price || product.ebook_price || product.ebookPrice || '0.00'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Category</p>
                                <p className="font-medium">{product.category || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Submitted</p>
                                <p className="font-medium text-sm">{product.created_at ? new Date(product.created_at).toLocaleDateString() : (product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A')}</p>
                              </div>
                            </div>

                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => onPageChange('digital-product-detail', product.id)}
                                title="View Product"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => onPageChange('edit-digital-product', product.id)}
                                title="Edit Product"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Published Products Section */}
            {publishedProducts.length > 0 && (
              <div>
                {pendingProducts.length > 0 && (
                  <h4 className="font-semibold mb-3 flex items-center text-green-600">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Published Products ({publishedProducts.length})
                  </h4>
                )}
                <div className="grid grid-cols-1 gap-4">
                  {publishedProducts.map((product) => (
          <Card key={product.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start space-x-4">
                <ImageWithFallback
                  src={product.cover_image || product.coverImage || product.cover || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}
                  alt={product.title}
                  className="w-24 h-32 object-cover rounded"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        {getProductIcon(product.product_type || product.productType || product.type)}
                        <Badge variant="outline" className="text-xs">
                          {getProductTypeName(product.product_type || product.productType || product.type)}
                        </Badge>
                      </div>
                      <h4 className="font-semibold text-lg">{product.title}</h4>
                      <p className="text-sm text-gray-600">by {product.author}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      Published
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Format</p>
                      <p className="font-medium">{product.format || 'Digital'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Sales</p>
                      <p className="font-medium">{product.sales || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Revenue</p>
                      <p className="font-medium text-[#2d5016]">${(product.revenue || 0).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Rating</p>
                      <p className="font-medium">{product.rating > 0 ? `${product.rating} (${product.reviews})` : 'N/A'}</p>
                    </div>
                  </div>

                  {/* Shareable Link */}
                  {product.shareable_slug && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 mr-2">
                          <p className="text-xs text-green-700 mb-1">Share this product:</p>
                          <p className="text-sm font-mono text-green-900 truncate">
                            {window.location.origin}/product/{product.shareable_slug}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0"
                          onClick={() => {
                            const url = `${window.location.origin}/product/${product.shareable_slug}`;
                            navigator.clipboard.writeText(url);
                            toast.success('Link copied to clipboard!');
                          }}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onPageChange('digital-product-detail', product.id)}
                      title="View Product"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    {(product.product_type === 'course' || product.productType === 'course' || product.type === 'course') && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="bg-blue-50 text-blue-700 hover:bg-blue-100"
                        onClick={() => {
                          // Create a modal or navigate to chapter management
                          // For now, we'll show a toast with info
                          toast.info('Chapter management coming soon!');
                        }}
                        title="Manage Course Chapters"
                      >
                        <Video className="h-3 w-3 mr-1" />
                        Chapters
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onPageChange('edit-digital-product', product.id)}
                      title="Edit Product"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this product?')) {
                          handleDeleteProduct(product.id);
                        }
                      }}
                      title="Delete Product"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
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
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#2d5016]">Digital Products Dashboard</h1>
          <p className="text-gray-600">Manage your digital products and track sales</p>
        </div>
      </div>

      {/* Seller Verification Alert */}
      <SellerVerificationAlert />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="products">My Products</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          {renderOverview()}
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          {renderMyProducts()}
        </TabsContent>

        <TabsContent value="sales" className="mt-6">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#2d5016]">Sales & Orders</h2>
            
            {/* Product Sales */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Product Sales (Books, Courses, etc.)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 text-center text-gray-600">
                <Download className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p>No product sales yet</p>
                <p className="text-sm mt-2">Sales of your digital products (books, courses, templates) will appear here.</p>
              </CardContent>
            </Card>

            {/* Service Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-purple-600" />
                  Service Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-purple-900 mb-2">How Service Orders Work</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Customers purchase your digital services (design, writing, consulting, etc.)</li>
                    <li>• You deliver work by uploading files or providing external links</li>
                    <li>• Payment is held until buyer approves or 7 days after delivery</li>
                    <li>• Buyers can request revisions or refunds if not satisfied</li>
                  </ul>
                </div>

                <div className="text-center py-8 text-gray-600">
                  <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p>No service orders yet</p>
                  <p className="text-sm mt-2">When customers purchase your services, they'll appear here.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <div className="space-y-6">
            {/* Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Page Views</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-[#2d5016]">0</p>
                  <p className="text-xs text-gray-500 mt-1">Total views across all products</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Conversion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-600">0%</p>
                  <p className="text-xs text-gray-500 mt-1">Visitors who make a purchase</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Avg. Order Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">$0.00</p>
                  <p className="text-xs text-gray-500 mt-1">Average customer transaction</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
              </CardHeader>
              <CardContent className="p-8 text-center text-gray-600">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p>Analytics data will appear once you start getting views and sales.</p>
                <p className="text-sm mt-2">Track your product performance, customer behavior, and sales trends.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#2d5016]">Publisher Settings</h2>
            
            {/* Payment Policy Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5" />
                  <span>Payment Policy for Digital Products</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">How Payouts Work</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Commission: 3.5% + ₦200 (or equivalent) per transaction for digital products</li>
                    <li>• For books: Payment released immediately after purchase</li>
                    <li>• For services: Payment held until buyer approval or 7 days after delivery</li>
                    <li>• Minimum payout threshold: $50 USD equivalent</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Bank Account Setup */}
            <SellerBankAccountSetup />

            {/* Digital Product Link Manager */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ExternalLink className="h-5 w-5" />
                  <span>Digital Product Links</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Manage external links for your courses and digital products. These links are shared with buyers after purchase.
                  </p>
                  {products.filter(p => p.external_link).length > 0 ? (
                    <div className="space-y-3">
                      {products.filter(p => p.external_link).map((product) => (
                        <div key={product.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{product.title}</p>
                            <a 
                              href={product.external_link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline truncate block"
                            >
                              {product.external_link}
                            </a>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(product.external_link, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p>No products with external links yet.</p>
                      <p className="text-sm mt-1">Add links when publishing courses or digital products.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}