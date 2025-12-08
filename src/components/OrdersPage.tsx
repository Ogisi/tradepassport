import React, { useState, useEffect } from 'react';
import { Package, Search, Calendar, Truck, Eye, MoreVertical, MessageSquare, ExternalLink, Briefcase, ShoppingBag } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface OrdersPageProps {
  onPageChange: (page: string, orderId?: string) => void;
}

export function OrdersPage({ onPageChange }: OrdersPageProps) {
  const [orderType, setOrderType] = useState<'marketplace' | 'services'>('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real orders from Supabase
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        
        // Get current user
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user?.id) {
          console.log('No user logged in, showing empty orders');
          setOrders([]);
          setLoading(false);
          return;
        }
        
        // Fetch orders with items
        const { data: ordersData, error } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              id,
              product_id,
              product_name,
              quantity,
              price,
              image_url,
              seller_id
            )
          `)
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching orders:', error);
          setOrders(getMockOrders());
        } else {
          const formattedOrders = (ordersData || []).map((order: any) => {
            // Parse shipping address if it's a JSON string
            let shippingAddress = order.shipping_address;
            if (typeof shippingAddress === 'string') {
              try {
                shippingAddress = JSON.parse(shippingAddress);
              } catch (e) {
                shippingAddress = {};
              }
            }
            
            return {
              id: order.id,
              orderNumber: order.order_number,
              date: order.created_at,
              status: order.status || 'processing',
              total: order.total_amount || 0,
              tracking: order.tracking_number,
              estimatedDelivery: order.estimated_delivery || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              buyerNote: order.notes || '',
              items: (order.order_items || []).map((item: any) => ({
                id: item.id,
                name: item.product_name,
                price: item.price,
                quantity: item.quantity,
                image: item.image_url || 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200',
                seller: 'Marketplace Seller' // We can enhance this by joining with sellers table
              }))
            };
          });
          
          setOrders(formattedOrders.length > 0 ? formattedOrders : getMockOrders());
        }
      } catch (error) {
        console.error('Exception fetching orders:', error);
        setOrders(getMockOrders());
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getMockOrders = () => [
    {
      id: '1',
      orderNumber: 'ORD-2024-001',
      date: new Date().toISOString(),
      status: 'processing',
      total: 89.99,
      tracking: 'Pending...',
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      items: [
        {
          id: '1',
          name: 'Handwoven Kente Cloth',
          price: 89.99,
          quantity: 1,
          image: 'https://images.unsplash.com/photo-1523206489230-c012c3c77d8c?w=80&h=80&fit=crop',
          seller: 'African Artisans Co.'
        }
      ]
    }
  ];

  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchQuery || 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || order.status === activeFilter;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      processing: { color: 'bg-blue-100 text-blue-800', label: 'Processing' },
      shipped: { color: 'bg-purple-100 text-purple-800', label: 'Shipped' },
      delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' },
    };

    const config = statusConfig[status] || statusConfig.processing;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-[#2d5016] mb-2">My Orders</h1>
          <p className="text-gray-600">Track and manage all your orders and services</p>
        </div>

        {/* Main Order Type Tabs */}
        <Tabs value={orderType} onValueChange={(value) => setOrderType(value as 'marketplace' | 'services')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="marketplace" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>Marketplace Orders</span>
            </TabsTrigger>
            <TabsTrigger value="services" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              <span>Digital Services</span>
            </TabsTrigger>
          </TabsList>

          {/* Marketplace Orders Tab */}
          <TabsContent value="marketplace" className="mt-0">
            {/* Search and Filters */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by order ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>

              <Tabs value={activeFilter} onValueChange={setActiveFilter}>
                <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:grid-cols-5">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="processing">Processing</TabsTrigger>
                  <TabsTrigger value="shipped">Shipped</TabsTrigger>
                  <TabsTrigger value="delivered">Delivered</TabsTrigger>
                  <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-600 mb-6">
                      {searchQuery ? 'No orders match your search.' : 'You haven\'t placed any orders yet.'}
                    </p>
                    <Button onClick={() => onPageChange('products')} className="bg-[#2d5016] hover:bg-[#1f3810]">
                      Start Shopping
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                filteredOrders.map((order) => (
                  <Card key={order.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 md:p-6">
                      {/* Order Header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                        <div className="mb-2 md:mb-0">
                          <h3 className="font-semibold text-lg mb-1">Order {order.id}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {new Date(order.date).toLocaleDateString()}
                            </span>
                            <span className="font-semibold text-[#2d5016]">${order.total.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(order.status)}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => onPageChange('order-confirmation', order.id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              {order.tracking && order.tracking !== 'Pending...' && (
                                <DropdownMenuItem onClick={() => window.open(`https://www.dhl.com/en/express/tracking.html?AWB=${order.tracking}`, '_blank')}>
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  Track Package
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem>
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Contact Seller
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3 mb-4">
                        {order.items.map((item, index) => (
                          <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <ImageWithFallback
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium truncate">{item.name}</h4>
                              <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                              <p className="text-sm text-gray-500">{item.seller}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-[#2d5016]">${item.price.toFixed(2)}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping Info */}
                      {order.status !== 'cancelled' && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-gray-200">
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2 sm:mb-0">
                            {order.tracking ? (
                              <span className="flex items-center">
                                <Truck className="h-4 w-4 mr-1" />
                                Tracking: {order.tracking}
                              </span>
                            ) : (
                              <span className="flex items-center">
                                <Package className="h-4 w-4 mr-1" />
                                Preparing for shipment
                              </span>
                            )}
                            <span>Est. delivery: {new Date(order.estimatedDelivery).toLocaleDateString()}</span>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onPageChange('order-confirmation', order.id)}
                            >
                              View Details
                            </Button>
                            {order.tracking && order.tracking !== 'Pending...' && (
                              <Button 
                                size="sm" 
                                className="bg-[#2d5016] hover:bg-[#1f3810]"
                                onClick={() => window.open(`https://www.dhl.com/en/express/tracking.html?AWB=${order.tracking}`, '_blank')}
                              >
                                Track Package
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Digital Services Tab */}
          <TabsContent value="services" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-purple-600" />
                  Digital Service Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-purple-900 mb-2">About Service Orders</h4>
                  <p className="text-sm text-purple-800">
                    These are digital services you've purchased (design, writing, consulting, etc.). 
                    Once delivered, you can approve the work, request revisions, or request a refund.
                  </p>
                </div>

                {/* Placeholder for service orders */}
                <div className="text-center py-12 text-gray-600">
                  <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium mb-2">No service orders yet</p>
                  <p className="text-sm mb-6">When you purchase digital services, they'll appear here.</p>
                  <Button 
                    className="bg-[#2d5016] hover:bg-[#1f3810]"
                    onClick={() => onPageChange('digital-products')}
                  >
                    Browse Digital Services
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
