import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Package, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Sparkles,
  Info,
  RefreshCw,
  Eye
} from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { toast } from 'sonner@2.0.3';
import { seedAllPlatformProducts } from '../lib/platformProducts';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabaseClient';

export function AdminPlatformProducts() {
  const { user } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [seedResults, setSeedResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [platformProducts, setPlatformProducts] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState({ marketplace: 0, digital: 0 });

  // Load existing platform products
  const loadPlatformProducts = async () => {
    setLoading(true);
    try {
      // Get all products (pending and approved) created by admin
      const { data: mpProducts, error: mpError } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', user?.id || '')
        .order('created_at', { ascending: false })
        .limit(20);

      const { data: dgProducts, error: dgError } = await supabase
        .from('digital_products')
        .select('*')
        .eq('publisher_id', user?.id || '')
        .order('created_at', { ascending: false })
        .limit(20);

      if (mpError) console.error('Error loading marketplace products:', mpError);
      if (dgError) console.error('Error loading digital products:', dgError);

      // Get total counts
      const { count: mpCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user?.id || '');

      const { count: dgCount } = await supabase
        .from('digital_products')
        .select('*', { count: 'exact', head: true })
        .eq('publisher_id', user?.id || '');

      setTotalCount({ 
        marketplace: mpCount || 0, 
        digital: dgCount || 0 
      });

      // Combine products
      const combined = [
        ...(mpProducts || []).map(p => ({ ...p, type: 'marketplace' })),
        ...(dgProducts || []).map(p => ({ ...p, type: 'digital' }))
      ];

      setPlatformProducts(combined);
      console.log('✅ Loaded platform products:', combined.length);
    } catch (error) {
      console.error('❌ Error loading platform products:', error);
      toast.error('Failed to load platform products');
    } finally {
      setLoading(false);
    }
  };

  // Load on mount
  useEffect(() => {
    if (user?.id) {
      loadPlatformProducts();
    }
  }, [user?.id]);

  const handleSeedProducts = async () => {
    if (!user?.id) {
      toast.error('You must be logged in as admin to seed products');
      return;
    }

    setSeeding(true);
    setSeedResults(null);

    try {
      console.log('🌱 Starting seed process with admin user ID:', user.id);
      toast.info('Seeding platform products... This may take a moment.');
      
      const results = await seedAllPlatformProducts(user.id);
      
      setSeedResults(results);
      
      if (results.totalSuccess === results.totalProducts) {
        toast.success(`Successfully seeded ${results.totalSuccess} platform products!`);
      } else {
        toast.warning(`Seeded ${results.totalSuccess}/${results.totalProducts} products. Some failed.`);
      }
      
      console.log('✅ Seed results:', results);
      
      // Reload the products list
      await loadPlatformProducts();
    } catch (error) {
      console.error('❌ Error seeding products:', error);
      toast.error('Failed to seed platform products. Check console for details.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-[#d4a574]" />
          <span>Platform Products</span>
        </CardTitle>
        <CardDescription>
          Seed demonstration products to showcase the platform to investors
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-800">
            This will create a variety of platform-owned products (marketplace and digital) 
            all marked as <strong>pending</strong>. You can then review and approve the ones 
            you want to display, or delete the ones you don't need.
          </AlertDescription>
        </Alert>

        <div className="bg-gray-50 p-4 rounded-lg space-y-3">
          <h4 className="font-semibold text-sm">What will be created:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Marketplace Products (~20+)</p>
                <p className="text-xs text-gray-600">
                  Textiles, Agriculture, Arts & Crafts, Home Decor
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Digital Products (~10+)</p>
                <p className="text-xs text-gray-600">
                  Books, Online Courses, Professional Services
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Seed Results */}
        {seedResults && (
          <div className="mt-4 space-y-2 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Seed Results</h4>
              <Badge className={seedResults.totalSuccess === seedResults.totalProducts ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                {seedResults.totalSuccess}/{seedResults.totalProducts} successful
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Marketplace: {seedResults.marketplace?.success || 0}/{seedResults.marketplace?.total || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-purple-600" />
                <span>Digital: {seedResults.digital?.success || 0}/{seedResults.digital?.total || 0}</span>
              </div>
            </div>
            {seedResults.errors && seedResults.errors.length > 0 && (
              <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
                <p className="font-semibold mb-1">Errors:</p>
                {seedResults.errors.slice(0, 3).map((err: string, idx: number) => (
                  <p key={idx}>• {err}</p>
                ))}
              </div>
            )}
          </div>
        )}

        <Button
          onClick={handleSeedProducts}
          disabled={seeding}
          className="w-full bg-[#2d5016] hover:bg-[#1f3810] text-white"
          size="lg"
        >
          {seeding ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Seeding Products...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Seed Platform Products
            </span>
          )}
        </Button>

        <div className="text-xs text-gray-500 text-center pt-2">
          Note: You can run this multiple times, but it will create duplicate products.
          Use the Product Approval tab to manage all products.
        </div>

        {/* Current Platform Products */}
        <div className="border-t pt-4 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold">Your Platform Products</h4>
            <Button
              variant="outline"
              size="sm"
              onClick={loadPlatformProducts}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-blue-50 p-3 rounded-lg text-center">
              <p className="text-2xl font-bold text-blue-600">{totalCount.marketplace}</p>
              <p className="text-xs text-gray-600">Marketplace</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg text-center">
              <p className="text-2xl font-bold text-purple-600">{totalCount.digital}</p>
              <p className="text-xs text-gray-600">Digital</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg text-center">
              <p className="text-2xl font-bold text-green-600">{totalCount.marketplace + totalCount.digital}</p>
              <p className="text-xs text-gray-600">Total</p>
            </div>
          </div>

          {/* Products List */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-[#2d5016]" />
            </div>
          ) : platformProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>No platform products yet</p>
              <p className="text-sm mt-1">Click "Seed Platform Products" to get started</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {platformProducts.map((product) => (
                <div 
                  key={product.id} 
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {/* Image */}
                  {(product.images?.[0] || product.cover_image) && (
                    <img 
                      src={product.images?.[0] || product.cover_image} 
                      alt={product.name || product.title}
                      className="w-12 h-12 object-cover rounded"
                    />
                  )}
                  
                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {product.name || product.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        variant="outline" 
                        className={
                          product.type === 'marketplace' 
                            ? 'bg-blue-50 text-blue-700 border-blue-200' 
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }
                      >
                        {product.type}
                      </Badge>
                      <Badge 
                        className={
                          product.status === 'pending' 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : product.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }
                      >
                        {product.status}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        ₦{product.price?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-800">
            <p className="font-semibold mb-2">💡 Admin Tab Features Guide:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li><strong>Platform Tab:</strong> Create sample products to populate the marketplace</li>
              <li><strong>Product Approval:</strong> Approve/reject all pending products (auto-populated after seeding)</li>
              <li><strong>Transactions:</strong> Monitor all payments (populated when customers make purchases)</li>
              <li><strong>Seller Payments:</strong> Process seller payouts (populated from completed orders)</li>
              <li><strong>Bank Accounts:</strong> View all seller bank details (populated when sellers add accounts)</li>
              <li><strong>Orders:</strong> Monitor all platform orders (populated when customers checkout)</li>
            </ul>
            <p className="mt-2 text-xs">
              <strong>Note:</strong> After seeding products, go to Product Approval tab to approve them. 
              Once approved, they'll appear in the marketplace for customers to purchase.
            </p>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}