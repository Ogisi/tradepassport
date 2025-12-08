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
  RefreshCw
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
  }>({
    name: '',
    price: '',
    category: '',
    stock: '',
    description: '',
    image: '',
    imageFile: undefined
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

    try {
      setLoading(true);
      
      // Upload image to Supabase Storage if provided
      let imageUrl = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400';
      if (newProduct.imageFile) {
        console.log('📤 Uploading product image to Supabase Storage...');
        const { uploadProductImage } = await import('../lib/storageUpload');
        const uploadResult = await uploadProductImage(newProduct.imageFile, user?.id || 'guest');
        imageUrl = uploadResult.url;
        console.log('✅ Product image uploaded:', imageUrl);
      }

      // Get or create category_id (for now, we'll skip category)
      // In a production app, you'd have a categories dropdown that returns the UUID
      
      const productData = {
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock) || 0,
        description: newProduct.description || '',
        image: imageUrl, // Single image string for display
        images: [imageUrl], // Array of images for backward compatibility
        seller_id: user?.id || 'demo',
        status: 'pending', // Will be pending until admin approves
        is_featured: false,
        country_of_origin: user?.country || 'Nigeria',
      };

      console.log('📦 Creating product in database...', productData);
      
      // Use supabase client directly since we know the exact schema
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('products')
        .insert([productData])
        .select();
      
      if (error) {
        console.error('❌ Error creating product:', error);
        throw new Error(error.message);
      }
      
      console.log('✅ Product created successfully:', data);
      toast.success('Product submitted for admin approval!');
      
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
        imageFile: undefined
      });
      
      setShowAddProductModal(false);
    } catch (error) {
      console.error('❌ Error creating product:', error);
      toast.error('Failed to create product. Please check your connection and try again.');
    } finally {
      setLoading(false);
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
                        setNewProduct({ ...newProduct, imageFile: files[0] });
                      }
                    }}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-gray-500">Upload product images (JPG, PNG, WebP). First image will be the main image.</p>
                  {newProduct.imageFile && (
                    <p className="text-xs text-green-600">✓ Image selected: {newProduct.imageFile.name}</p>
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
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddProductModal(false)}>
                Cancel
              </Button>
              <Button 
                className="bg-[#2d5016] hover:bg-[#1f3810]"
                onClick={handleAddProduct}
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Product'}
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
                            <p className="text-xs sm:text-sm text-gray-500">{product.category}</p>
                            <p className="text-xs sm:hidden text-[#2d5016] font-medium">${product.price}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">${product.price}</TableCell>
                      <TableCell className="hidden md:table-cell">{product.stock}</TableCell>
                      <TableCell className="hidden md:table-cell">{product.sales || 0}</TableCell>
                      <TableCell>{getStatusBadge(product.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 sm:space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => onPageChange('product-detail', product.id)}
                            title="Edit Product"
                          >
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="hidden sm:flex"
                            onClick={() => onPageChange('product-detail', product.id)}
                            title="View Product"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this product?')) {
                                handleDeleteProduct(product.id);
                              }
                            }}
                            title="More Options"
                          >
                            <MoreVertical className="h-3 w-3 sm:h-4 sm:w-4" />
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

  const renderOrders = () => {
    // Use real orders data instead of mock data
    const displayOrders = ordersData.map(order => ({
      id: order.orderNumber || `#${order.id.substring(0, 8)}`,
      customer: order.customer || 'Customer',
      email: order.buyer_email || 'customer@email.com',
      product: order.items && order.items.length > 0 
        ? order.items.map((item: any) => `${item.product_name} (x${item.quantity})`).join(', ')
        : 'N/A',
      amount: order.total || 0,
      status: order.status || 'pending',
      paymentStatus: order.payment_status || 'pending',
      date: order.date,
      buyerNote: '',
      shippingAddress: order.shipping_address || 'Address will be provided'
    }));

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-[#2d5016]">Orders</h2>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Date Range
            </Button>
          </div>
        </div>

        {displayOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-gray-500">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-gray-600 mb-2">No orders yet</p>
                <p className="text-sm text-gray-500">When customers place orders, they will appear here</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {displayOrders.map((order) => (
            <Card key={order.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                {/* Order Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{order.id}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>{order.customer} ({order.email})</span>
                      <span>{order.date}</span>
                      <span className="font-semibold text-[#2d5016]">${order.amount.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2 lg:mt-0">
                    <Badge variant={order.status === 'Delivered' ? 'default' : order.status === 'Shipped' ? 'secondary' : 'outline'}>
                      {order.status}
                    </Badge>
                    <Badge variant={order.paymentStatus === 'released' ? 'default' : 'outline'}>
                      Payment {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                {/* Product and Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Product</p>
                    <p className="font-medium">{order.product}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Shipping Address</p>
                    <p className="text-sm text-gray-600">{order.shippingAddress}</p>
                  </div>
                </div>

                {/* Buyer Note */}
                {order.buyerNote && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-blue-800">Buyer's Note:</p>
                        <p className="text-sm text-blue-700 mt-1">{order.buyerNote}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Message Customer
                  </Button>
                  {order.status !== 'Delivered' && (
                    <Button 
                      size="sm" 
                      className="bg-[#2d5016] hover:bg-[#1f3810] text-white"
                      onClick={async () => {
                        try {
                          const response = await fetch('https://rokffndborqhomhtnigc.supabase.co/functions/v1/make-server-b858397b/shipping/create', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${localStorage.getItem('authToken') || 'mock-jwt-development-token'}`
                            },
                            body: JSON.stringify({
                              orderId: order.id,
                              toAddress: {
                                fullName: 'Customer Name',
                                street: order.shippingAddress,
                                city: 'Lagos',
                                postalCode: '100001',
                                country: 'nigeria',
                                phone: '+234 800 000 0000',
                                email: 'customer@example.com'
                              },
                              items: [{ productId: '1', quantity: 1, price: order.amount }],
                              serviceCode: 'P'
                            })
                          });
                          
                          if (response.ok) {
                            const data = await response.json();
                            if (data.labelUrl) {
                              // Open label in new window or download
                              const win = window.open('', '_blank');
                              if (win) {
                                win.document.write(`<iframe src="${data.labelUrl}" style="border:0; width:100%; height:100vh"></iframe>`);
                              }
                            }
                            alert(`Shipping label created! Tracking: ${data.trackingNumber}`);
                          }
                        } catch (error) {
                          console.error('Error creating shipping label:', error);
                          alert('Failed to create shipping label');
                        }
                      }}
                    >
                      <Package className="h-4 w-4 mr-2" />
                      Print Shipping Label
                    </Button>
                  )}
                  {order.status === 'Processing' && (
                    <Button size="sm" variant="outline">
                      Mark as Shipped
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
        )}
      </div>
    );
  };

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#2d5016]">Analytics</h2>
        <Select defaultValue="7days">
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="3months">Last 3 months</SelectItem>
            <SelectItem value="1year">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Page Views</p>
                <p className="text-2xl font-bold">2,847</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.5%
                </p>
              </div>
              <Eye className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold">3.2%</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +0.8%
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Order Value</p>
                <p className="text-2xl font-bold">$67.50</p>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  -2.1%
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Return Rate</p>
                <p className="text-2xl font-bold">1.8%</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  -0.5%
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(analyticsData?.topProducts || [
              { name: 'Handwoven Kente Cloth', revenue: '$1,245', views: '2,847', sales: 23 },
              { name: 'Traditional Ankara Dress', revenue: '$987', views: '1,923', sales: 18 },
              { name: 'Beaded Jewelry Set', revenue: '$654', views: '1,456', sales: 15 }
            ]).map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-600">{product.sales} sales • {product.views} views</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[#2d5016]">{product.revenue}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCustomers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#2d5016]">Customers</h2>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Customer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold">847</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Repeat Customers</p>
                <p className="text-2xl font-bold">23%</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Customer Value</p>
                <p className="text-2xl font-bold">$127</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Customers */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Customers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead className="hidden sm:table-cell">Location</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead className="hidden md:table-cell">Last Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { name: 'Sarah Johnson', email: 'sarah@email.com', location: 'New York, USA', orders: 3, spent: '$287', lastOrder: '2024-02-15' },
                  { name: 'Michael Chen', email: 'michael@email.com', location: 'London, UK', orders: 1, spent: '$89', lastOrder: '2024-02-14' },
                  { name: 'Emma Wilson', email: 'emma@email.com', location: 'Toronto, CA', orders: 2, spent: '$156', lastOrder: '2024-02-13' }
                ].map((customer, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{customer.name}</p>
                        <p className="text-sm text-gray-600">{customer.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{customer.location}</TableCell>
                    <TableCell>{customer.orders}</TableCell>
                    <TableCell className="font-medium">{customer.spent}</TableCell>
                    <TableCell className="hidden md:table-cell">{customer.lastOrder}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#2d5016]">Settings</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            toast.info('Refreshing verification status...');
            loadData();
          }}
          className="flex items-center space-x-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Status</span>
        </Button>
      </div>

      {/* Account Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-500" />
              <span>Account Status</span>
            </div>
            <span className="text-xs text-gray-500 font-normal">
              Current: {verificationStatus.status}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {verificationStatus.status === 'approved' ? (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium text-green-900">Account Verified</p>
                    <p className="text-sm text-green-700">Your seller account is approved and active</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800">Verified</Badge>
              </div>
            ) : verificationStatus.status === 'rejected' ? (
              <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="font-medium text-red-900">Verification Rejected</p>
                    <p className="text-sm text-red-700">
                      {verificationStatus.rejectionReason || 'Your verification documents were rejected. Please resubmit.'}
                    </p>
                  </div>
                </div>
                <Badge className="bg-red-100 text-red-800">Rejected</Badge>
              </div>
            ) : verificationStatus.status === 'pending' ? (
              <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  <div>
                    <p className="font-medium text-yellow-900">Verification Pending</p>
                    <p className="text-sm text-yellow-700">Your documents are under review by our team</p>
                  </div>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Upload className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-blue-900">Verification Required</p>
                    <p className="text-sm text-blue-700">Please submit your verification documents to start selling</p>
                  </div>
                </div>
                <Badge className="bg-blue-100 text-blue-800">Not Submitted</Badge>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Account Type</p>
                <p className="font-medium">Individual Seller</p>
              </div>
              <div>
                <p className="text-gray-600">Member Since</p>
                <p className="font-medium">January 2024</p>
              </div>
              <div>
                <p className="text-gray-600">Verification Status</p>
                <p className={`font-medium ${
                  verificationStatus.status === 'approved' ? 'text-green-600' :
                  verificationStatus.status === 'rejected' ? 'text-red-600' :
                  verificationStatus.status === 'pending' ? 'text-yellow-600' :
                  'text-blue-600'
                }`}>
                  {verificationStatus.status === 'approved' ? 'Documents Approved' :
                   verificationStatus.status === 'rejected' ? 'Documents Rejected' :
                   verificationStatus.status === 'pending' ? 'Under Review' :
                   'Not Submitted'}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Payment Status</p>
                <p className="font-medium text-blue-600">On Hold Policy</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Policy Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Payment Policy</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">How Payouts Work</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Payments are held until goods are delivered to customers</li>
              <li>• Funds released after customer confirmation or 7 days post-delivery</li>
              <li>• Returns may affect payout timing based on our return policy</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Bank Account Setup - Using the new component */}
      <SellerBankAccountSetup />

      {/* Shipping Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Truck className="h-5 w-5" />
            <span>Shipping & Returns</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Shipping Time</Label>
              <Select defaultValue="7-14">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3-7">3-7 business days</SelectItem>
                  <SelectItem value="7-14">7-14 business days</SelectItem>
                  <SelectItem value="14-21">14-21 business days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Return Policy</Label>
              <Select defaultValue="30days">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no-returns">No Returns</SelectItem>
                  <SelectItem value="14days">14 Days</SelectItem>
                  <SelectItem value="30days">30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {[
              { label: 'New Orders', description: 'Get notified when you receive new orders' },
              { label: 'Payment Updates', description: 'Updates on payment releases and holds' },
              { label: 'Customer Messages', description: 'Messages from customers about your products' },
              { label: 'Return Requests', description: 'When customers request returns' }
            ].map((setting, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{setting.label}</p>
                  <p className="text-sm text-gray-600">{setting.description}</p>
                </div>
                <Button variant="outline" size="sm">
                  Enabled
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-3">
        <Button variant="outline">Cancel</Button>
        <Button className="bg-[#2d5016] hover:bg-[#1f3810]">Save Changes</Button>
      </div>
    </div>
  );

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 flex items-center space-x-1">
            <Clock className="h-3 w-3" />
            <span>Pending Approval</span>
          </Badge>
        );
      case 'published':
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'out of stock':
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Out of Stock
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-800">
            Rejected
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col lg:flex-row">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onPageChange?.('home')}
                className="text-gray-600"
              >
                <Home className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-lg font-bold text-[#2d5016]">Seller Dashboard</h1>
                <p className="text-sm text-gray-600">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user?.email || 'Seller'}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="lg:hidden bg-white border-b border-gray-200">
            <nav className="p-4">
              <ul className="space-y-2">
                {sidebarItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        setActiveTab(item.id);
                        setShowMobileMenu(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === item.id
                          ? 'bg-[#2d5016] text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}

        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-[#2d5016]">Seller Dashboard</h1>
                <p className="text-sm text-gray-600">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user?.email || 'Seller'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onPageChange?.('home')}
                className="text-gray-600"
                title="Back to Home"
              >
                <Home className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <nav className="p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-[#2d5016] text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-8">
          {/* Seller Verification Alert */}
          <SellerVerificationAlert />
          
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
                <p className="text-gray-600">Loading dashboard...</p>
              </div>
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </div>
    </div>
  );
}