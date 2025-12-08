import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ShoppingBag, RefreshCw, Loader2, Package } from 'lucide-react';
import { adminAPI } from '../lib/api';

export function AdminOrders() {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      console.log('📦 Loading all orders...');
      const result = await adminAPI.getAllOrders();
      console.log('✅ Loaded orders:', result.orders);
      setOrders(result.orders || []);
    } catch (error) {
      console.error('❌ Failed to load orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'processing':
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
      case 'refunded':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <ShoppingBag className="h-5 w-5 text-[#2d5016]" />
            <span>All Orders</span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={loadOrders}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#2d5016]" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No orders found</p>
            <p className="text-sm mt-2">No customers have placed orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Card key={order.id} className="border-l-4 border-l-[#2d5016]">
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    {/* Order Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold flex items-center gap-2">
                          Order #{order.id?.substring(0, 8) || 'N/A'}
                          <Badge className={getStatusColor(order.status || 'pending')}>
                            {order.status || 'pending'}
                          </Badge>
                          <Badge className={getPaymentStatusColor(order.payment_status || 'pending')}>
                            {order.payment_status || 'pending'}
                          </Badge>
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          ${order.total_amount?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.payment_method || 'N/A'}
                        </p>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm font-semibold mb-1">Customer</p>
                      <p className="text-sm">
                        {order.customer ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() : order.buyer_name || 'Unknown Customer'}
                      </p>
                      <p className="text-xs text-gray-600">
                        {order.customer?.email || order.buyer_email || 'No email'}
                      </p>
                    </div>

                    {/* Order Items */}
                    {order.order_items && order.order_items.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          Items ({order.order_items.length})
                        </p>
                        <div className="space-y-2">
                          {order.order_items.map((item: any, index: number) => (
                            <div key={item.id || index} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                              <div className="flex-1">
                                <p className="font-medium">{item.product_name || 'Unknown Product'}</p>
                                <p className="text-xs text-gray-600">
                                  Qty: {item.quantity} × ${item.price?.toFixed(2) || '0.00'}
                                </p>
                              </div>
                              <p className="font-medium">
                                ${item.subtotal?.toFixed(2) || '0.00'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Shipping Address */}
                    {order.shipping_address && (
                      <div className="bg-blue-50 p-3 rounded text-sm">
                        <p className="font-semibold mb-1">Shipping Address</p>
                        <p>{order.shipping_address.street || ''}</p>
                        <p>
                          {[order.shipping_address.city, order.shipping_address.state, order.shipping_address.postal_code]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                        <p>{order.shipping_address.country || ''}</p>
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
  );
}
