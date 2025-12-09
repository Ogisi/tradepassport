import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Package, 
  ShoppingCart, 
  Users, 
  Plus, 
  Edit, 
  Eye, 
  MoreVertical,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Menu,
  Home,
  Settings,
  Bell,
  CreditCard,
  Truck,
  Star,
  DollarSign,
  Clock,
  AlertTriangle,
  Shield,
  CheckCircle,
  MessageSquare,
  Upload,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { sellerAPI, productAPI } from '../lib/api';
import { CommissionCalculator } from './CommissionCalculator';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { SellerVerificationAlert } from './SellerVerificationAlert';
import { SellerBankAccountSetup } from './SellerBankAccountSetup';

interface SellerDashboardProps {
  onPageChange?: (page: string, productId?: string) => void;
}

export function SellerDashboard({ onPageChange }: SellerDashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false); // Local state for product upload
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [myProducts, setMyProducts] = useState<any[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<{
    status: 'pending' | 'approved' | 'rejected' | 'not_submitted';
    rejectionReason?: string;
  }>({ status: 'not_submitted' });
  const [previousVerificationStatus, setPreviousVerificationStatus] = useState<string>('not_submitted');
  
  // Product form state
  const [newProduct, setNewProduct] = useState<{
    name: string;
    price: string;
    category: string;
    stock: string;
    description: string;
    image: string;
    imageFile?: File;
    imageFiles?: File[]; // Store multiple image files
    features: string;
  }>({
    name: '',
    price: '',
    category: '',
    stock: '',
    description: '',
    image: '',
    imageFile: undefined,
    imageFiles: [],
    features: ''
  });

  // Load seller data function - moved outside useEffect for reusability
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load analytics data
      const analytics = await sellerAPI.getAnalytics();
      setAnalyticsData(analytics);
      
      // Load seller's orders and products from Supabase database
      if (user?.id) {
        try {
          const { supabase } = await import('../lib/supabaseClient');
          
          // Load verification status
          const { data: verificationDocs, error: verificationError } = await supabase
            .from('seller_verification_documents')
            .select('*')
            .eq('user_id', user.id)
            .order('uploaded_at', { ascending: false })
            .limit(1);
          
          if (verificationDocs && verificationDocs.length > 0 && !verificationError) {
            const latestDoc = verificationDocs[0];
            const newStatus = {
              status: latestDoc.status || 'not_submitted',
              rejectionReason: latestDoc.rejection_reason
            };
            setVerificationStatus(newStatus);
            console.log('📋 Loaded verification status from database:', {
              status: latestDoc.status,
              docId: latestDoc.id,
              uploadedAt: latestDoc.uploaded_at
            });
          } else {
            console.log('📋 No verification documents found, setting status to not_submitted');
            setVerificationStatus({ status: 'not_submitted' });
          }
          
          // Load products
          const { data: productsData, error: productsError } = await supabase
            .from('products')
            .select('*')
            .eq('seller_id', user.id)
            .order('created_at', { ascending: false });
          
          if (productsData && !productsError) {
            setMyProducts(productsData);
          } else if (productsError) {
            console.error('Error loading products:', productsError);
          }
          
          // Load orders where this seller has items
          // First get order_items for this seller
          const { data: orderItems, error: orderItemsError } = await supabase
            .from('order_items')
            .select(`
              *,
              orders (
                id,
                total_amount,
                status,
                payment_status,
                created_at,
                buyer_name,
                buyer_email,
                shipping_address
              )
            `)
            .eq('seller_id', user.id)
            .order('created_at', { ascending: false });
          
          if (orderItems && !orderItemsError) {
            // Group order items by order and create order objects
            const ordersMap = new Map();
            
            orderItems.forEach((item: any) => {
              if (item.orders) {
                const orderId = item.orders.id;
                
                if (!ordersMap.has(orderId)) {
                  ordersMap.set(orderId, {
                    id: item.orders.id,
                    orderNumber: `#${item.orders.id.substring(0, 8).toUpperCase()}`,
                    customer: item.orders.buyer_name || 'Unknown',
                    date: new Date(item.orders.created_at).toLocaleDateString(),
                    status: item.orders.status || 'pending',
                    payment_status: item.orders.payment_status || 'pending',
                    total: item.orders.total_amount || 0,
                    items: []
                  });
                }
                
                // Add this item to the order
                ordersMap.get(orderId).items.push({
                  product_name: item.product_name,
                  quantity: item.quantity,
                  price: item.price,
                  subtotal: item.subtotal
                });
              }
            });
            
            // Convert map to array
            const ordersArray = Array.from(ordersMap.values());
            console.log('📦 Loaded seller orders:', ordersArray.length);
            setOrdersData(ordersArray);
          } else if (orderItemsError) {
            console.error('Error loading order items:', orderItemsError);
            setOrdersData([]);
          }
        } catch (error) {
          console.error('Error loading data from database:', error);
        }
      }
    } catch (error) {
      console.error('Error loading seller data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Watch for verification status changes and notify user
  useEffect(() => {
    if (previousVerificationStatus !== verificationStatus.status) {
      if (verificationStatus.status === 'approved' && previousVerificationStatus === 'pending') {
        toast.success('🎉 Congratulations! Your seller account has been verified!', {
          duration: 5000
        });
      } else if (verificationStatus.status === 'rejected' && previousVerificationStatus === 'pending') {
        toast.error('Your verification was rejected. Please check the reason and resubmit.', {
          duration: 5000
        });
      }
      setPreviousVerificationStatus(verificationStatus.status);
    }
  }, [verificationStatus.status, previousVerificationStatus]);

  // Load seller data on component mount
  useEffect(() => {
    if (!user?.id) return;
    loadData();
  }, [user?.id]); // Only reload when user ID changes, not the entire user object

  const handleAddProduct = async () => {
    // Validate required fields
    if (!newProduct.name || !newProduct.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate that at least one image is selected
    if (!newProduct.imageFiles || newProduct.imageFiles.length === 0) {
      toast.error('Please select at least one product image');
      return;
    }

    // Prevent double submission
    if (isUploading) {
      console.log('⚠️ Upload already in progress, ignoring duplicate request');
      return;
    }

    try {
      setIsUploading(true);
      console.log('🚀 Starting product upload process...');
      
      // Upload images to Supabase Storage
      let imageUrls: string[] = [];
      if (newProduct.imageFiles && newProduct.imageFiles.length > 0) {
        console.log(`📤 Uploading ${newProduct.imageFiles.length} product images to Supabase Storage...`);
        toast.info(`Uploading ${newProduct.imageFiles.length} image(s)...`, { duration: 2000 });
        
        const { uploadProductImage } = await import('../lib/storageUpload');
        
        // Upload all images with individual progress
        for (let i = 0; i < newProduct.imageFiles.length; i++) {
          const file = newProduct.imageFiles[i];
          console.log(`📤 Uploading image ${i + 1}/${newProduct.imageFiles.length}: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`);
          
          try {
            const uploadResult = await uploadProductImage(file, user?.id || 'guest');
            imageUrls.push(uploadResult.url);
            console.log(`✅ Image ${i + 1}/${newProduct.imageFiles.length} uploaded successfully:`, uploadResult.url);
            
            if (newProduct.imageFiles.length > 1) {
              toast.info(`Uploaded ${i + 1}/${newProduct.imageFiles.length} images`, { duration: 1000 });
            }
          } catch (uploadError: any) {
            console.error(`❌ Failed to upload image ${i + 1}:`, uploadError);
            throw new Error(`Failed to upload image "${file.name}": ${uploadError.message}`);
          }
        }
        
        console.log('✅ All images uploaded successfully:', imageUrls);
        toast.success('All images uploaded successfully!', { duration: 2000 });
      } else {
        // Fallback to default image
        imageUrls = ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400'];
      }
      
      const imageUrl = imageUrls[0]; // Main image is the first one

      // Parse features from textarea (one per line)
      const featuresArray = newProduct.features
        .split('\n')
        .map(f => f.trim())
        .filter(f => f.length > 0);
      
      const productData = {
        category: newProduct.category || 'General',
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock) || 0,
        description: newProduct.description || '',
        image: imageUrl, // Single image string for display (first image)
        images: imageUrls, // Array of all uploaded images
        seller_id: user?.id || 'demo',
        status: 'pending', // Will be pending until admin approves
        is_featured: false,
        country_of_origin: user?.country || 'Nigeria',
        // Note: features field not included as it doesn't exist in products table schema
      };

      console.log('📦 Creating product in database...', productData);
      toast.info('Saving product to database...', { duration: 2000 });
      
      // Use supabase client directly since we know the exact schema
      const { supabase } = await import('../lib/supabaseClient');
      
      const { data, error } = await supabase
        .from('products')
        .insert([productData])
        .select();
      
      if (error) {
        console.error('❌ Database error creating product:', error);
        throw new Error(`Database error: ${error.message || 'Unknown database error'}`);
      }
      
      console.log('✅ Product created successfully in database:', data);
      toast.success('Product submitted for admin approval!', { duration: 3000 });
      
      // Reload products
      await loadData();
      
      // Reset form
      setNewProduct({
        name: '',
        price: '',
        category: '',
        stock: '',
        description: '',
        image: '',
        imageFile: undefined,
        imageFiles: [],
        features: ''
      });
      
      setShowAddProductModal(false);
    } catch (error: any) {
      console.error('❌ Error creating product:', error);
      const errorMessage = error?.message || 'Unknown error occurred';
      toast.error(`Failed to create product: ${errorMessage}`, { duration: 5000 });
    } finally {
      setIsUploading(false);
      console.log('🏁 Product upload process complete');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      setLoading(true);
      
      // Use supabase client directly since we know the exact schema
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);
      
      if (error) {
        console.error('❌ Error deleting product:', error);
        throw new Error(error.message);
      }
      
      console.log('✅ Product deleted successfully:', data);
      toast.success('Product deleted successfully!');
      
      // Reload products
      await loadData();
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      toast.error('Failed to delete product. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const stats = analyticsData ? [
    {
      title: 'Total Revenue',
      value: analyticsData.totalRevenue,
      change: analyticsData.revenueChange,
      trend: analyticsData.revenueChange.startsWith('+') ? 'up' : 'down',
      icon: TrendingUp
    },
    {
      title: 'Orders',
      value: analyticsData.totalOrders.toString(),
      change: analyticsData.ordersChange,
      trend: analyticsData.ordersChange.startsWith('+') ? 'up' : 'down',
      icon: ShoppingCart
    },
    {
      title: 'Active Products',
      value: myProducts.length.toString(),
      change: '+0',
      trend: 'up',
      icon: Package
    },
    {
      title: 'Customers',
      value: analyticsData.totalCustomers.toString(),
      change: analyticsData.customersChange,
      trend: analyticsData.customersChange.startsWith('+') ? 'up' : 'down',
      icon: Users
    }
  ] : [
    {
      title: 'Total Revenue',
      value: '$0.00',
      change: '+0%',
      trend: 'up',
      icon: TrendingUp
    },
    {
      title: 'Orders',
      value: '0',
      change: '+0%',
      trend: 'up',
      icon: ShoppingCart
    },
    {
      title: 'Active Products',
      value: myProducts.length.toString(),
      change: '+0',
      trend: 'up',
      icon: Package
    },
    {
      title: 'Customers',
      value: '0',
      change: '+0%',
      trend: 'up',
      icon: Users
    }
  ];

  // Display seller's products - use myProducts from state
  const products = myProducts;

  const orders = ordersData.length > 0 ? ordersData.map(order => ({
    id: order.orderNumber || `#${order.id.substring(0, 8)}`,
    customer: order.customer || 'Customer',
    product: order.items && order.items.length > 0 
      ? order.items.map((item: any) => item.product_name).join(', ')
      : 'Product',
    amount: order.total || 0,
    status: order.status || 'pending',
    date: order.date || 'N/A'
  })) : [];

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-[#2d5016]">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <stat.icon className="h-12 w-12 text-[#2d5016] opacity-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-gray-600 mb-1">No orders yet</p>
                <p className="text-sm text-gray-500">Your orders will appear here once customers start buying</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead className="hidden sm:table-cell">Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.slice(0, 5).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.orderNumber || `#${order.id.substring(0, 8)}`}</TableCell>
                        <TableCell className="hidden sm:table-cell">{order.customer}</TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {order.items && order.items.length > 0 
                            ? order.items.map((item: any) => item.product_name).join(', ')
                            : order.product || 'N/A'}
                        </TableCell>
                        <TableCell>${order.total || order.amount || 0}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell className="hidden md:table-cell">{order.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Commission Calculator */}
        <div className="lg:col-span-1">
          <CommissionCalculator isBook={false} />
        </div>
      </div>
    </div>
  );

  const renderProducts = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#2d5016]">Products</h2>
        <Dialog open={showAddProductModal} onOpenChange={setShowAddProductModal}>
          <DialogTrigger asChild>
            <Button className="bg-[#2d5016] hover:bg-[#1f3810]">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="sm:text-right">Name*</Label>
                <Input 
                  id="name" 
                  className="sm:col-span-3" 
                  placeholder="Product name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="sm:text-right">Price*</Label>
                <Input 
                  id="price" 
                  type="number" 
                  className="sm:col-span-3" 
                  placeholder="0.00"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="sm:text-right">Category*</Label>
                <Select value={newProduct.category} onValueChange={(value) => setNewProduct({ ...newProduct, category: value })}>
                  <SelectTrigger className="sm:col-span-3">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fashion">Fashion & Textiles</SelectItem>
                    <SelectItem value="Cash Crops">Cash Crops</SelectItem>
                    <SelectItem value="Art">Art & Crafts</SelectItem>
                    <SelectItem value="Jewelry">Jewelry</SelectItem>
                    <SelectItem value="Food">Food & Beverages</SelectItem>
                    <SelectItem value="Home">Home & Decor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="stock" className="sm:text-right">Stock</Label>
                <Input 
                  id="stock" 
                  type="number" 
                  className="sm:col-span-3" 
                  placeholder="0"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-4">
                <Label htmlFor="image" className="sm:text-right">Product Images*</Label>
                <div className="sm:col-span-3 space-y-2">
                  <Input 
                    id="image-file" 
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = e.target.files;
                      if (files && files.length > 0) {
                        const filesArray = Array.from(files);
                        setNewProduct({ ...newProduct, imageFiles: filesArray });
                      }
                    }}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-gray-500">Upload product images (JPG, PNG, WebP). First image will be the main image.</p>
                  {newProduct.imageFiles && newProduct.imageFiles.length > 0 && (
                    <p className="text-xs text-green-600">✓ {newProduct.imageFiles.length} image(s) selected</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="sm:text-right">Description</Label>
                <Textarea 
                  id="description" 
                  className="sm:col-span-3" 
                  placeholder="Product description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-4">
                <Label htmlFor="features" className="sm:text-right">Key Features</Label>
                <div className="sm:col-span-3 space-y-2">
                  <Textarea 
                    id="features" 
                    className="min-h-[100px]" 
                    placeholder="Enter one feature per line, e.g.:&#10;100% authentic handmade&#10;High-quality materials&#10;Traditional craftsmanship"
                    value={newProduct.features}
                    onChange={(e) => setNewProduct({ ...newProduct, features: e.target.value })}
                  />
                  <p className="text-xs text-gray-500">Enter each key feature on a new line</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddProductModal(false)}>
                Cancel
              </Button>
              <Button 
                className="bg-[#2d5016] hover:bg-[#1f3810]"
                onClick={handleAddProduct}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Add Product'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-6">
          {products.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-gray-600 mb-2">No products yet</p>
              <p className="text-sm text-gray-500 mb-4">Start by adding your first product to the marketplace</p>
              <Button 
                className="bg-[#2d5016] hover:bg-[#1f3810]"
                onClick={() => setShowAddProductModal(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Product
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="hidden sm:table-cell">Price</TableHead>
                    <TableHead className="hidden md:table-cell">Stock</TableHead>
                    <TableHead className="hidden md:table-cell">Sales</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <ImageWithFallback
                            src={product.image}
                            alt={product.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-sm sm:text-base">{product.name}</p>
                            <p className="text-xs text-gray-500 sm:hidden">${product.price}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">${product.price}</TableCell>
                      <TableCell className="hidden md:table-cell">{product.stock || 0}</TableCell>
                      <TableCell className="hidden md:table-cell">{product.sales || 0}</TableCell>
                      <TableCell>
                        {product.status === 'approved' && (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approved
                          </Badge>
                        )}
                        {product.status === 'pending' && (
                          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                        {product.status === 'rejected' && (
                          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Rejected
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onPageChange?.('product-detail', product.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this product?')) {
                                handleDeleteProduct(product.id);
                              }
                            }}
                          >
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; label: string } } = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      processing: { color: 'bg-blue-100 text-blue-800', label: 'Processing' },
      shipped: { color: 'bg-purple-100 text-purple-800', label: 'Shipped' },
      delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge className={`${config.color} hover:${config.color}`}>
        {config.label}
      </Badge>
    );
  };

  const renderOrders = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#2d5016]">Orders</h2>
      <Card>
        <CardContent className="p-6">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-gray-600 mb-2">No orders yet</p>
              <p className="text-sm text-gray-500">Orders from customers will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{order.product}</TableCell>
                      <TableCell>${order.amount}</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#2d5016]">Analytics</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-[#2d5016]">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <stat.icon className="h-12 w-12 text-[#2d5016] opacity-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Performance Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-gray-600 mb-2">Analytics charts coming soon</p>
            <p className="text-sm text-gray-500">Track your sales performance over time</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCustomers = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#2d5016]">Customers</h2>
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-12 text-gray-500">
            <Users className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-gray-600 mb-2">No customer data yet</p>
            <p className="text-sm text-gray-500">Customer information will appear here once you start selling</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#2d5016]">Settings</h2>
      
      {/* Verification Alert */}
      <SellerVerificationAlert />
      
      {/* Bank Account Setup */}
      <SellerBankAccountSetup />
      
      <Card>
        <CardHeader>
          <CardTitle>Store Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="store-name">Store Name</Label>
            <Input id="store-name" placeholder="Your store name" />
          </div>
          <div>
            <Label htmlFor="store-description">Store Description</Label>
            <Textarea id="store-description" placeholder="Tell customers about your store" />
          </div>
          <Button className="bg-[#2d5016] hover:bg-[#1f3810]">Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'products':
        return renderProducts();
      case 'orders':
        return renderOrders();
      case 'analytics':
        return renderAnalytics();
      case 'customers':
        return renderCustomers();
      case 'settings':
        return renderSettings();
      default:
        return renderDashboard();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-[#2d5016]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-gray-200">
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-[#2d5016]">Seller Dashboard</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange('products')}
            className="text-gray-600 hover:text-[#2d5016]"
            title="Back to Marketplace"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#2d5016] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-gray-200">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange('products')}
            className="text-gray-600 hover:text-[#2d5016] mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold text-[#2d5016] flex-1">Seller Dashboard</h1>
          <Button variant="ghost" size="sm" onClick={() => setShowMobileMenu(!showMobileMenu)}>
            <Menu className="h-6 w-6" />
          </Button>
        </header>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="lg:hidden bg-white border-b border-gray-200 p-4">
            <nav className="space-y-2">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-[#2d5016] text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Content Area */}
        <main className="p-4 lg:p-8 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}