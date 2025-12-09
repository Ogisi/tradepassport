// API configuration and functions for connecting to backend
import { projectId, publicAnonKey } from '../utils/supabase/info';
import db from './supabaseClient';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-b858397b`;

// Types
export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  images?: string[]; // Array of product images
  seller: string;
  location: string;
  category: string;
  featured?: boolean;
  description?: string;
  stock?: number;
  features?: string[]; // Key features editable by seller
  stockCount?: number;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isSeller: boolean; // Legacy field, kept for backward compatibility
  isProductSeller?: boolean; // Seller on main marketplace
  isBookSeller?: boolean; // Author/publisher on book marketplace
  isAdmin?: boolean; // Admin access for product approval
  country?: string;
  profileImage?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface Order {
  id: string;
  customerId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
  shippingAddress?: any;
}

// Mock data for initial development
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Handwoven Kente Cloth',
    price: 89.99,
    originalPrice: 120.00,
    rating: 4.8,
    reviews: 124,
    image: 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080',
    seller: 'Kwame Textiles',
    location: 'Ghana',
    category: 'Fashion',
    featured: true,
    description: 'Authentic handwoven Kente cloth featuring traditional Ghanaian patterns and colors.',
    stock: 15
  },
  {
    id: '2',
    name: 'Premium Cocoa Beans',
    price: 95.00,
    rating: 4.9,
    reviews: 234,
    image: 'https://images.unsplash.com/photo-1579892876774-9ca92271193f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwY29jb2ElMjBiZWFucyUyMGNvZmZlZXxlbnwxfHx8fDE3NTkzNDQ1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    seller: 'Golden Coast Farms',
    location: 'Ivory Coast',
    category: 'Cash Crops',
    featured: true,
    description: 'Premium quality cocoa beans sourced directly from sustainable farms.',
    stock: 50
  }
];

const mockUser: User = {
  id: '1',
  email: 'kwame@example.com',
  firstName: 'Kwame',
  lastName: 'Asante',
  isSeller: true
};

// API utility function
async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    // For auth endpoints, use publicAnonKey, for others use stored token
    const isAuthEndpoint = endpoint.startsWith('/auth/');
    const token = isAuthEndpoint ? publicAnonKey : (localStorage.getItem('authToken') || publicAnonKey);
    
    console.log(`🌐 API Call: ${endpoint}, Token: ${token.substring(0, 20)}...`);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error ${response.status} for ${endpoint}:`, errorText);
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();
    console.log(`✅ API Success: ${endpoint}`, result);
    return result;
  } catch (error) {
    console.warn(`⚠️ API call failed for ${endpoint}, using mock data:`, error);
    // Return mock data for development when backend is not available
    throw error;
  }
}

// Authentication APIs
export const authAPI = {
  login: async (email: string, password: string): Promise<{ user: User; token: string }> => {
    try {
      const result = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      // Store token on successful login
      if (result.token) {
        localStorage.setItem('authToken', result.token);
      }
      
      return result;
    } catch (error) {
      // Mock login for development
      return new Promise((resolve) => {
        setTimeout(() => {
          const token = 'mock-jwt-token';
          localStorage.setItem('authToken', token);
          resolve({ user: mockUser, token });
        }, 1000);
      });
    }
  },

  register: async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isSeller?: boolean;
  }): Promise<{ user: User; token: string }> => {
    try {
      const result = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      
      // Store token on successful registration
      if (result.token) {
        localStorage.setItem('authToken', result.token);
      }
      
      return result;
    } catch (error) {
      // Mock registration for development
      return new Promise((resolve) => {
        setTimeout(() => {
          const token = 'mock-jwt-token';
          const user: User = {
            id: Date.now().toString(),
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            isSeller: userData.isSeller || false
          };
          localStorage.setItem('authToken', token);
          resolve({ user, token });
        }, 1000);
      });
    }
  },

  logout: async (): Promise<void> => {
    localStorage.removeItem('authToken');
    try {
      return await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
      // Silent fail for logout
    }
  },

  getProfile: async (): Promise<User> => {
    try {
      return await apiCall('/auth/profile');
    } catch (error) {
      // Return mock user for development
      return mockUser;
    }
  },
};

// Product APIs - using direct Supabase database calls
export const productAPI = {
  getProducts: async (params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ products: Product[]; total: number }> => {
    try {
      console.log('📦 Fetching products from Supabase database...', params);
      const { data, error } = await db.products.getAll({
        status: 'approved', // Only show approved products (changed from 'published' to match schema)
        category: params?.category,
        search: params?.search,
      });

      if (error) {
        console.error('❌ Error fetching products:', error);
        throw new Error(error);
      }

      const products = data || [];
      console.log('✅ Got products from database:', products.length);
      return { products, total: products.length };
    } catch (error) {
      console.error('❌ Failed to fetch products:', error);
      throw error;
    }
  },

  getProduct: async (id: string): Promise<Product> => {
    try {
      console.log('📦 Fetching product from Supabase database:', id);
      const { data, error } = await db.products.getById(id);

      if (error) {
        console.error('❌ Error fetching product:', error);
        throw new Error(error);
      }

      if (!data || data.length === 0) {
        throw new Error('Product not found');
      }

      const product = data[0];
      
      // Parse images if it's a JSON string
      if (product.images && typeof product.images === 'string') {
        try {
          product.images = JSON.parse(product.images);
        } catch (e) {
          console.warn('Failed to parse images JSON, treating as single image');
          product.images = [product.image];
        }
      } else if (!product.images) {
        product.images = [product.image];
      }
      
      // Parse features if it's a JSON string
      if (product.features && typeof product.features === 'string') {
        try {
          product.features = JSON.parse(product.features);
        } catch (e) {
          console.warn('Failed to parse features JSON');
        }
      }

      console.log('✅ Got product from database:', product);
      return product;
    } catch (error) {
      console.error('❌ Failed to fetch product:', error);
      throw error;
    }
  },

  createProduct: async (productData: any): Promise<Product> => {
    try {
      console.log('📦 Creating product in Supabase database...', productData);
      
      // Add required fields
      const newProduct = {
        ...productData,
        status: 'pending', // All new products start as pending
        product_type: productData.product_type || 'marketplace',
        rating: 0,
        reviews: 0,
      };

      const { data, error } = await db.products.create(newProduct);

      if (error) {
        console.error('❌ Error creating product:', error);
        throw new Error(error);
      }

      console.log('✅ Product created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Failed to create product:', error);
      throw error;
    }
  },

  updateProduct: async (id: string, productData: Partial<Product>): Promise<Product> => {
    try {
      console.log('📦 Updating product in Supabase database:', id, productData);
      const { data, error } = await db.products.update(id, productData);

      if (error) {
        console.error('❌ Error updating product:', error);
        throw new Error(error);
      }

      console.log('✅ Product updated successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Failed to update product:', error);
      throw error;
    }
  },

  deleteProduct: async (id: string): Promise<void> => {
    try {
      console.log('📦 Deleting product from Supabase database:', id);
      const { error } = await db.products.delete(id);

      if (error) {
        console.error('❌ Error deleting product:', error);
        throw new Error(error);
      }

      console.log('✅ Product deleted successfully');
    } catch (error) {
      console.error('❌ Failed to delete product:', error);
      throw error;
    }
  },
};

// Cart APIs
export const cartAPI = {
  getCart: async (): Promise<CartItem[]> => {
    try {
      // Ensure token exists
      const token = localStorage.getItem('authToken');
      if (!token) {
        localStorage.setItem('authToken', 'mock-jwt-development-token');
      }
      
      return await apiCall('/cart', {
        headers: {
          'user-id': getCurrentUser()?.id || 'mock-user-123'
        }
      });
    } catch (error) {
      console.warn('Cart API failed, using mock data:', error);
      // Return mock cart for development
      const cartData = localStorage.getItem('mockCart');
      return cartData ? JSON.parse(cartData) : [];
    }
  },

  addToCart: async (productId: string, quantity: number): Promise<CartItem> => {
    try {
      // Ensure token exists
      const token = localStorage.getItem('authToken');
      if (!token) {
        localStorage.setItem('authToken', 'mock-jwt-development-token');
      }
      
      return await apiCall('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
        headers: {
          'user-id': getCurrentUser()?.id || 'mock-user-123'
        }
      });
    } catch (error) {
      console.warn('Add to cart API failed, using mock data:', error);
      // Mock add to cart for development
      const product = mockProducts.find(p => p.id === productId);
      if (!product) throw new Error('Product not found');
      
      const cartItem: CartItem = {
        id: Date.now().toString(),
        productId,
        quantity,
        product
      };
      
      const cart = await cartAPI.getCart();
      const updatedCart = [...cart, cartItem];
      localStorage.setItem('mockCart', JSON.stringify(updatedCart));
      
      return cartItem;
    }
  },

  updateCartItem: async (itemId: string, quantity: number): Promise<CartItem> => {
    try {
      return await apiCall(`/cart/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      });
    } catch (error) {
      // Mock update for development
      const cart = await cartAPI.getCart();
      const updatedCart = cart.map(item => 
        item.id === itemId ? { ...item, quantity } : item
      );
      localStorage.setItem('mockCart', JSON.stringify(updatedCart));
      
      const updatedItem = updatedCart.find(item => item.id === itemId);
      if (!updatedItem) throw new Error('Cart item not found');
      return updatedItem;
    }
  },

  removeFromCart: async (itemId: string): Promise<void> => {
    try {
      return await apiCall(`/cart/${itemId}`, { method: 'DELETE' });
    } catch (error) {
      // Mock remove for development
      const cart = await cartAPI.getCart();
      const updatedCart = cart.filter(item => item.id !== itemId);
      localStorage.setItem('mockCart', JSON.stringify(updatedCart));
    }
  },

  clearCart: async (): Promise<void> => {
    try {
      return await apiCall('/cart', { 
        method: 'DELETE',
        headers: {
          'user-id': getCurrentUser()?.id || 'mock-user-123'
        }
      });
    } catch (error) {
      console.warn('Clear cart API failed, using mock data:', error);
      // Mock clear for development
      localStorage.removeItem('mockCart');
    }
  },
};

// Order APIs
export const orderAPI = {
  createOrder: async (orderData: {
    items: { productId: string; quantity: number }[];
    shippingAddress: any;
    paymentMethod: string;
  }): Promise<Order> => {
    try {
      return await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      // Mock create order for development
      const cartItems: CartItem[] = [];
      let total = 0;
      
      for (const item of orderData.items) {
        const product = mockProducts.find(p => p.id === item.productId);
        if (product) {
          const cartItem: CartItem = {
            id: Date.now().toString(),
            productId: item.productId,
            quantity: item.quantity,
            product
          };
          cartItems.push(cartItem);
          total += product.price * item.quantity;
        }
      }
      
      const order: Order = {
        id: `ORD-${Date.now()}`,
        customerId: mockUser.id,
        items: cartItems,
        total,
        status: 'pending',
        createdAt: new Date().toISOString(),
        shippingAddress: orderData.shippingAddress
      };
      
      return order;
    }
  },

  getOrders: async (): Promise<Order[]> => {
    try {
      return await apiCall('/orders');
    } catch (error) {
      // Return mock orders for development
      return [];
    }
  },

  getOrder: async (id: string): Promise<Order> => {
    try {
      return await apiCall(`/orders/${id}`);
    } catch (error) {
      throw new Error('Order not found');
    }
  },

  updateOrderStatus: async (id: string, status: Order['status']): Promise<Order> => {
    try {
      return await apiCall(`/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
    } catch (error) {
      throw new Error('Failed to update order');
    }
  },
};

// Seller APIs
export const sellerAPI = {
  register: async (sellerData: any): Promise<any> => {
    try {
      return await apiCall('/sellers/register', {
        method: 'POST',
        body: JSON.stringify(sellerData),
      });
    } catch (error) {
      // Mock seller registration for development
      return {
        id: Date.now().toString(),
        ...sellerData,
        status: 'pending',
        verificationStatus: 'documents_required',
        createdAt: new Date().toISOString()
      };
    }
  },

  getAnalytics: async (sellerId?: string): Promise<any> => {
    try {
      const params = sellerId ? `?sellerId=${sellerId}` : '';
      return await apiCall(`/analytics/dashboard${params}`);
    } catch (error) {
      console.warn('Analytics API failed, returning empty data:', error);
      // Return empty/zero analytics data for production
      return {
        totalRevenue: '$0.00',
        totalOrders: 0,
        totalCustomers: 0,
        avgOrderValue: '$0.00',
        revenueChange: '+0%',
        ordersChange: '+0%',
        customersChange: '+0%',
        avgOrderChange: '+0%',
        pageViews: 0,
        conversionRate: '0%',
        returnRate: '0%',
        topProducts: []
      };
    }
  },

  getOrders: async (sellerId?: string): Promise<Order[]> => {
    try {
      const params = sellerId ? `?sellerId=${sellerId}` : '';
      return await apiCall(`/orders${params}`);
    } catch (error) {
      console.warn('Orders API failed, returning empty data:', error);
      // Return empty orders array for production
      return [];
    }
  }
};

// Initialize backend function
export const initializeBackend = async (): Promise<void> => {
  try {
    console.log('🚀 Initializing TradePassport backend...');
    
    // Test health check first
    const healthResponse = await fetch(`${API_BASE_URL}/health`, {
      headers: { 'Authorization': `Bearer ${publicAnonKey}` }
    }).catch(() => null);
    
    if (!healthResponse || !healthResponse.ok) {
      console.warn('⚠️ Backend health check failed - app will use Supabase database directly');
      return;
    }
    
    console.log('✅ Backend connection successful');
    
    // Initialize sample data
    const initResponse = await fetch(`${API_BASE_URL}/init`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    }).catch(() => null);
    
    if (initResponse && initResponse.ok) {
      const result = await initResponse.json();
      console.log('✅ Backend initialized successfully:', result.message);
    }
  } catch (error) {
    console.warn('❌ Backend initialization failed:', error);
  }
};

// Check if user is authenticated (deprecated - use AuthContext instead)
export const isAuthenticated = (): boolean => {
  console.warn('⚠️ isAuthenticated() is deprecated. Use AuthContext instead.');
  return false;
};

// Get current user (deprecated - use AuthContext instead)
export const getCurrentUser = (): User | null => {
  console.warn('⚠️ getCurrentUser() is deprecated. Use AuthContext instead.');
  return null;
};

// Admin APIs - using direct Supabase database calls
export const adminAPI = {
  getPendingProducts: async (): Promise<{ products: any[]; total: number }> => {
    try {
      console.log('🔍 Fetching pending products...');
      
      // Fetch pending marketplace products
      const { data: marketplaceData, error: marketplaceError } = await db.products.getPending();
      console.log('🔍 Marketplace pending response:', { data: marketplaceData, error: marketplaceError });
      if (marketplaceError) {
        console.error('❌ Error fetching pending marketplace products:', marketplaceError);
      }
      
      // Fetch pending digital products
      const { data: digitalData, error: digitalError } = await db.digitalProducts.getPending();
      console.log('🔍 Digital products pending response:', { data: digitalData, error: digitalError });
      if (digitalError) {
        console.error('❌ Error fetching pending digital products:', digitalError);
      }
      
      // Transform marketplace products
      const marketplaceProducts = (marketplaceData || []).map((product: any) => ({
        ...product,
        productType: 'marketplace',
        isDigitalProduct: false,
        image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null, // Map first image from images array
        seller: product.seller?.email || product.seller?.full_name || 'Unknown Seller', // Convert seller object to string
        sellerName: product.seller?.email || product.seller?.full_name || 'Unknown Seller',
      }));
      
      // Transform digital products
      const digitalProducts = (digitalData || []).map((product: any) => ({
        ...product,
        name: product.title, // Map title to name for consistency
        productType: product.product_type || 'digital', // Use the actual product_type from the product
        isDigitalProduct: true,
        image: product.cover_image, // Use cover_image from digital_products table
        coverImage: product.cover_image,
        title: product.title || product.name,
        author: product.author || 'Digital Publisher',
        sellerName: product.author || 'Digital Publisher',
        publisher: null, // No publisher object available without join
      }));
      
      // Combine both arrays
      const allProducts = [...marketplaceProducts, ...digitalProducts];
      
      // Sort by creation date (newest first)
      allProducts.sort((a, b) => {
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();
        return dateB - dateA;
      });
      
      console.log(`✅ Got ${marketplaceProducts.length} marketplace + ${digitalProducts.length} digital = ${allProducts.length} total pending products`);
      return { products: allProducts, total: allProducts.length };
    } catch (error) {
      console.error('❌ Admin API failed to get pending products:', error);
      throw error;
    }
  },

  approveProduct: async (productId: string, isDigitalProduct: boolean = false): Promise<{ message: string }> => {
    try {
      console.log('✅ Approving product:', productId, 'Digital:', isDigitalProduct);
      
      const { error } = isDigitalProduct 
        ? await db.digitalProducts.approve(productId)
        : await db.products.approve(productId);
      
      if (error) {
        console.error('❌ Error approving product:', error);
        throw new Error(error);
      }
      
      console.log('✅ Product approved successfully');
      return { message: 'Product approved successfully' };
    } catch (error) {
      console.error('❌ Failed to approve product:', error);
      throw new Error('Failed to approve product');
    }
  },

  rejectProduct: async (productId: string, reason: string, isDigitalProduct: boolean = false): Promise<{ message: string }> => {
    try {
      console.log('❌ Rejecting product:', productId, 'Reason:', reason, 'Digital:', isDigitalProduct);
      
      const { error } = isDigitalProduct
        ? await db.digitalProducts.reject(productId, reason)
        : await db.products.reject(productId, reason);
      
      if (error) {
        console.error('❌ Error rejecting product:', error);
        throw new Error(error);
      }
      
      console.log('✅ Product rejected successfully');
      return { message: 'Product rejected successfully' };
    } catch (error) {
      console.error('❌ Failed to reject product:', error);
      throw new Error('Failed to reject product');
    }
  },

  // Homepage management
  getSliders: async (): Promise<any[]> => {
    const { data, error } = await db.sliders.getAll();
    if (error) throw new Error(error);
    return data || [];
  },

  createSlider: async (slider: any): Promise<any> => {
    const { data, error } = await db.sliders.create(slider);
    if (error) throw new Error(error);
    return data;
  },

  updateSlider: async (id: string, updates: any): Promise<any> => {
    const { data, error } = await db.sliders.update(id, updates);
    if (error) throw new Error(error);
    return data;
  },

  deleteSlider: async (id: string): Promise<void> => {
    const { error } = await db.sliders.delete(id);
    if (error) throw new Error(error);
  },

  // Promoted products management
  getPromotedProducts: async (): Promise<any[]> => {
    const { data, error } = await db.promotedProducts.getActive();
    if (error) throw new Error(error);
    return data || [];
  },

  createPromotedProduct: async (promotion: any): Promise<any> => {
    const { data, error } = await db.promotedProducts.create(promotion);
    if (error) throw new Error(error);
    return data;
  },

  updatePromotedProduct: async (id: string, updates: any): Promise<any> => {
    const { data, error } = await db.promotedProducts.update(id, updates);
    if (error) throw new Error(error);
    return data;
  },

  deletePromotedProduct: async (id: string): Promise<void> => {
    const { error } = await db.promotedProducts.delete(id);
    if (error) throw new Error(error);
  },

  // Verification documents management
  getPendingVerifications: async (): Promise<{ verifications: any[]; total: number }> => {
    try {
      console.log('🔍 Fetching pending verification documents...');
      const { data, error } = await db.verificationDocuments.getPending();
      if (error) throw new Error(error);
      console.log('✅ Loaded pending verifications:', data);
      return { verifications: data || [], total: (data || []).length };
    } catch (error) {
      console.error('❌ Failed to get pending verifications:', error);
      throw error;
    }
  },

  getAllVerifications: async (): Promise<any[]> => {
    const { data, error } = await db.verificationDocuments.getAll();
    if (error) throw new Error(error);
    return data || [];
  },

  approveVerification: async (id: string, reviewedBy: string): Promise<any> => {
    const { data, error } = await db.verificationDocuments.approve(id, reviewedBy);
    if (error) throw new Error(error);
    return data;
  },

  rejectVerification: async (id: string, reason: string, reviewedBy: string): Promise<any> => {
    const { data, error } = await db.verificationDocuments.reject(id, reason, reviewedBy);
    if (error) throw new Error(error);
    return data;
  },
  
  // ============================================================
  // PAYMENT AND TRANSACTION MANAGEMENT APIs
  // ============================================================
  
  // Get all transactions with optional filtering
  getTransactions: async (filters?: {
    transactionType?: string;
    paymentStatus?: string;
    payoutStatus?: string;
    sellerId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{ transactions: any[]; total: number }> => {
    try {
      console.log('📊 Fetching transactions from Supabase with filters:', filters);
      
      // Query order_items joined with orders to get transaction data
      let query = db.supabase
        .from('order_items')
        .select(`
          *,
          orders (
            id,
            status,
            payment_status,
            total_amount,
            created_at,
            buyer_name,
            buyer_email
          ),
          users:seller_id (
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false });
      
      // Apply filters
      if (filters?.sellerId) {
        query = query.eq('seller_id', filters.sellerId);
      }
      
      if (filters?.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      
      if (filters?.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ Supabase error fetching transactions:', error);
        throw error;
      }
      
      // Transform data to match expected format
      const transactions = (data || []).map((item: any) => ({
        id: item.id,
        order_id: item.orders?.id || 'N/A',
        product_name: item.product_name || 'Unknown Product',
        seller_name: item.users ? `${item.users.first_name || ''} ${item.users.last_name || ''}`.trim() : 'Unknown Seller',
        seller_id: item.seller_id,
        buyer_name: item.orders?.buyer_name || 'Unknown Buyer',
        transaction_type: item.product_type === 'digital' ? 'digital_product' : 'marketplace',
        payment_method: item.orders?.payment_method || 'unknown',
        payment_status: item.orders?.payment_status || 'pending',
        gross_amount: item.subtotal || 0,
        platform_commission: item.platform_commission || 0,
        seller_amount: item.seller_payout || 0,
        payout_status: item.payout_status || 'pending',
        delivery_status: item.orders?.status || 'pending',
        has_issue: false,
        created_at: item.created_at
      }));
      
      console.log(`✅ Loaded ${transactions.length} transactions from Supabase`);
      
      return {
        transactions,
        total: transactions.length
      };
    } catch (error) {
      console.error('❌ Failed to get transactions:', error);
      throw error;
    }
  },
  
  // Update transaction status
  updateTransactionStatus: async (transactionId: string, updates: {
    payment_status?: string;
    payout_status?: string;
    delivery_status?: string;
    has_issue?: boolean;
    issue_type?: string;
  }): Promise<any> => {
    try {
      console.log('🔄 Updating transaction status:', transactionId, updates);
      return await apiCall(`/admin/transactions/${transactionId}/status`, {
        method: 'POST',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      console.error('❌ Failed to update transaction status:', error);
      throw error;
    }
  },
  
  // Get seller payouts (aggregated by seller)
  getSellerPayouts: async (filters?: {
    status?: string; // 'due', 'overdue', 'upcoming'
    frequency?: string; // 'weekly', 'bi-weekly', 'monthly'
  }): Promise<{ payouts: any[]; total: number }> => {
    try {
      console.log('💰 Fetching seller payouts from Supabase with filters:', filters);
      
      // Get all pending payouts grouped by seller
      const { data: orderItems, error: itemsError } = await db.supabase
        .from('order_items')
        .select(`
          seller_id,
          seller_payout,
          platform_commission,
          payout_status,
          created_at,
          users:seller_id (
            first_name,
            last_name,
            email
          )
        `)
        .in('payout_status', ['pending', 'scheduled']);
      
      if (itemsError) {
        console.error('❌ Error fetching order items:', itemsError);
        throw itemsError;
      }
      
      // Get bank account info for sellers
      const { data: bankAccounts } = await db.supabase
        .from('seller_bank_accounts')
        .select('*');
      
      // Group by seller and aggregate
      const sellerMap = new Map();
      
      (orderItems || []).forEach((item: any) => {
        const sellerId = item.seller_id;
        if (!sellerMap.has(sellerId)) {
          const sellerName = item.users ? `${item.users.first_name || ''} ${item.users.last_name || ''}`.trim() : 'Unknown Seller';
          const bankAccount = (bankAccounts || []).find((acc: any) => acc.seller_id === sellerId);
          
          sellerMap.set(sellerId, {
            id: sellerId,
            seller_id: sellerId,
            seller_name: sellerName,
            payout_frequency: 'bi-weekly',
            total_pending: 0,
            total_transactions: 0,
            next_payout_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            is_due: false,
            days_until_due: 14,
            bank_name: bankAccount?.bank_name || 'Not Set',
            account_number: bankAccount?.account_number || 'Not Set',
            account_name: bankAccount?.account_holder_name || sellerName,
            verification_status: bankAccount?.verification_status || 'unverified'
          });
        }
        
        const seller = sellerMap.get(sellerId);
        seller.total_pending += item.seller_payout || 0;
        seller.total_transactions += 1;
      });
      
      const payouts = Array.from(sellerMap.values());
      
      console.log(`✅ Loaded ${payouts.length} seller payouts from Supabase`);
      
      return {
        payouts,
        total: payouts.length
      };
    } catch (error) {
      console.error('❌ Failed to get seller payouts:', error);
      throw error;
    }
  },
  
  // Process payout for a specific seller
  processPayout: async (sellerId: string): Promise<{
    success: boolean;
    payout_reference: string;
    amount: number;
    transaction_count: number;
  }> => {
    try {
      console.log('💸 Processing payout for seller:', sellerId);
      return await apiCall(`/admin/payout/${sellerId}/process`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('❌ Failed to process payout:', error);
      throw error;
    }
  },
  
  // Get payout history
  getPayoutHistory: async (filters?: {
    sellerId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{ payouts: any[]; total: number }> => {
    try {
      console.log('📜 Fetching payout history from Supabase with filters:', filters);
      
      // Query order items that have been paid out
      let query = db.supabase
        .from('order_items')
        .select(`
          seller_id,
          seller_payout,
          payout_status,
          created_at,
          users:seller_id (
            first_name,
            last_name
          )
        `)
        .eq('payout_status', 'paid')
        .order('created_at', { ascending: false });
      
      if (filters?.sellerId) {
        query = query.eq('seller_id', filters.sellerId);
      }
      
      if (filters?.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      
      if (filters?.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ Error fetching payout history:', error);
        throw error;
      }
      
      // Transform to payout history format (grouped by date)
      const history = (data || []).map((item: any) => ({
        id: item.id || Math.random().toString(),
        seller_name: item.users ? `${item.users.first_name || ''} ${item.users.last_name || ''}`.trim() : 'Unknown',
        payout_date: new Date(item.created_at).toISOString().split('T')[0],
        amount: item.seller_payout || 0,
        status: 'completed',
        reference: `PAY-${item.id?.substring(0, 8) || 'XXXX'}`,
        transaction_count: 1
      }));
      
      console.log(`✅ Loaded ${history.length} payout history records from Supabase`);
      
      return {
        payouts: history,
        total: history.length
      };
    } catch (error) {
      console.error('❌ Failed to get payout history:', error);
      throw error;
    }
  },
  
  // Get transaction statistics
  getTransactionStats: async (): Promise<{
    total_transactions: number;
    total_revenue: number;
    pending_payouts: number;
    issues_count: number;
    marketplace_online: number;
    marketplace_pod: number;
    digital_products: number;
  }> => {
    try {
      console.log('📈 Fetching transaction statistics from Supabase');
      
      // Get all order items
      const { data: orderItems, error } = await db.supabase
        .from('order_items')
        .select(`
          *,
          orders (
            payment_status,
            payment_method
          )
        `);
      
      if (error) {
        console.error('❌ Supabase error fetching stats:', error);
        throw error;
      }
      
      const items = orderItems || [];
      
      // Calculate statistics
      const stats = {
        total_transactions: items.length,
        total_revenue: items
          .filter((item: any) => item.orders?.payment_status === 'completed')
          .reduce((sum: number, item: any) => sum + (item.platform_commission || 0), 0),
        pending_payouts: items
          .filter((item: any) => ['pending', 'scheduled'].includes(item.payout_status || 'pending'))
          .reduce((sum: number, item: any) => sum + (item.seller_payout || 0), 0),
        issues_count: 0, // Can be enhanced later
        marketplace_online: items.filter((item: any) => 
          item.product_type !== 'digital' && 
          ['online', 'card', 'bank_transfer', 'flutterwave'].includes(item.orders?.payment_method || '')
        ).length,
        marketplace_pod: items.filter((item: any) => 
          item.product_type !== 'digital' && 
          item.orders?.payment_method === 'pay_on_delivery'
        ).length,
        digital_products: items.filter((item: any) => item.product_type === 'digital').length
      };
      
      console.log('✅ Calculated transaction statistics:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Failed to get transaction stats:', error);
      throw error;
    }
  },
  
  // Get all seller bank accounts (admin)
  getAllBankAccounts: async (): Promise<{ accounts: any[]; total: number }> => {
    try {
      console.log('🏦 Fetching all seller bank accounts from Supabase...');
      
      const { data, error } = await db.supabase
        .from('seller_bank_accounts')
        .select(`
          *,
          seller:users!seller_id (
            id,
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('❌ Error fetching bank accounts:', error);
        throw error;
      }
      
      console.log(`✅ Loaded ${data?.length || 0} bank accounts from Supabase`);
      
      return {
        accounts: data || [],
        total: data?.length || 0
      };
    } catch (error) {
      console.error('❌ Failed to get bank accounts:', error);
      throw error;
    }
  },
  
  // Get all orders (admin)
  getAllOrders: async (filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{ orders: any[]; total: number }> => {
    try {
      console.log('📦 Fetching all orders from Supabase with filters:', filters);
      
      let query = db.supabase
        .from('orders')
        .select(`
          *,
          customer:users!customer_id (
            first_name,
            last_name,
            email
          ),
          order_items (
            *
          )
        `)
        .order('created_at', { ascending: false });
      
      // Apply filters
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      
      if (filters?.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ Error fetching orders:', error);
        throw error;
      }
      
      console.log(`✅ Loaded ${data?.length || 0} orders from Supabase`);
      
      return {
        orders: data || [],
        total: data?.length || 0
      };
    } catch (error) {
      console.error('❌ Failed to get orders:', error);
      throw error;
    }
  },
};