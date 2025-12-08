// Supabase client for database operations
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const SUPABASE_URL = `https://${projectId}.supabase.co`;

// Create Supabase client for Auth and real-time features
export const supabase = createClient(SUPABASE_URL, publicAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface SupabaseResponse<T = any> {
  data: T | null;
  error: any | null;
}

/**
 * Generic fetch wrapper for Supabase REST API
 */
async function supabaseFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<SupabaseResponse<T>> {
  try {
    // Get the session token from Supabase auth
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || publicAnonKey;
    
    // Log authentication details for debugging
    console.log('🔐 supabaseFetch auth details:', {
      endpoint,
      hasSession: !!session,
      userId: session?.user?.id || 'none',
      userEmail: session?.user?.email || 'anonymous',
      tokenType: session?.access_token ? 'user session token' : 'anon key'
    });
    
    const response = await fetch(`${SUPABASE_URL}/rest/v1${endpoint}`, {
      ...options,
      headers: {
        'apikey': publicAnonKey,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Supabase request failed:', error);
      return { data: null, error };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    console.error('Supabase request error:', error);
    return { data: null, error };
  }
}

/**
 * Helper function to check if current user is admin
 */
export async function checkIsAdmin(): Promise<boolean> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.id) {
      console.log('❌ No session found - user not logged in');
      return false;
    }
    
    console.log('🔍 Checking admin status for user:', session.user.email);
    
    // Query the users table to check is_admin flag
    const { data, error } = await supabase
      .from('users')
      .select('is_admin, role')
      .eq('id', session.user.id)
      .single();
    
    if (error) {
      console.error('❌ Error checking admin status:', error);
      return false;
    }
    
    console.log('✅ User admin status:', {
      userId: session.user.id,
      email: session.user.email,
      is_admin: data?.is_admin,
      role: data?.role
    });
    
    return data?.is_admin === true;
  } catch (error) {
    console.error('❌ Exception checking admin status:', error);
    return false;
  }
}

/**
 * Products API
 */
export const productsDB = {
  // Get all products with optional filters
  async getAll(filters?: {
    status?: string;
    category?: string;
    productType?: string;
    search?: string;
  }) {
    let endpoint = '/products?select=*';
    
    if (filters?.status) {
      endpoint += `&status=eq.${filters.status}`;
    }
    if (filters?.category) {
      endpoint += `&category=eq.${filters.category}`;
    }
    if (filters?.productType) {
      endpoint += `&product_type=eq.${filters.productType}`;
    }
    if (filters?.search) {
      endpoint += `&or=(name.ilike.%${filters.search}%,title.ilike.%${filters.search}%)`;
    }
    
    return supabaseFetch<any[]>(endpoint);
  },

  // Get product by ID
  async getById(id: string) {
    return supabaseFetch(`/products?id=eq.${id}&select=*`);
  },

  // Create new product
  async create(product: any) {
    return supabaseFetch('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  // Update product
  async update(id: string, updates: any) {
    console.log('🔄 Updating product:', id, 'Updates:', updates);
    const result = await supabaseFetch(`/products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    console.log('✅ Product update result:', result);
    return result;
  },

  // Delete product
  async delete(id: string) {
    return supabaseFetch(`/products?id=eq.${id}`, {
      method: 'DELETE',
    });
  },

  // Get pending products
  async getPending() {
    return supabaseFetch<any[]>('/products?status=eq.pending&select=*,seller:users!seller_id(*)&order=created_at.desc');
  },

  // Approve product
  async approve(id: string) {
    console.log('🔧 productsDB.approve called with id:', id);
    const result = await supabaseFetch(`/products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'approved' }),
    });
    console.log('🔧 productsDB.approve result:', JSON.stringify(result, null, 2));
    console.log('🔧 Has error?', !!result.error);
    console.log('🔧 Data:', result.data);
    return result;
  },

  // Reject product
  async reject(id: string, reason: string) {
    return supabaseFetch(`/products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        status: 'rejected',
        rejection_reason: reason 
      }),
    });
  },
};

/**
 * Sliders API
 */
export const slidersDB = {
  async getAll() {
    return supabaseFetch<any[]>('/homepage_sliders?is_active=eq.true&select=*&order=order_index.asc');
  },

  async create(slider: any) {
    return supabaseFetch('/homepage_sliders', {
      method: 'POST',
      body: JSON.stringify(slider),
    });
  },

  async update(id: string, updates: any) {
    return supabaseFetch(`/homepage_sliders?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return supabaseFetch(`/homepage_sliders?id=eq.${id}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Promoted Products API
 */
export const promotedProductsDB = {
  async getActive() {
    const now = new Date().toISOString();
    return supabaseFetch<any[]>(
      `/promoted_products?is_active=eq.true&promotion_end=gte.${now}&select=*,product:products(*)`
    );
  },

  async create(promotion: any) {
    return supabaseFetch('/promoted_products', {
      method: 'POST',
      body: JSON.stringify(promotion),
    });
  },

  async update(id: string, updates: any) {
    return supabaseFetch(`/promoted_products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return supabaseFetch(`/promoted_products?id=eq.${id}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Cart API
 */
export const cartDB = {
  async getByUserId(userId: string) {
    // Query cart_items with joins to get product details
    try {
      const { data: cartItems, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching cart items:', error);
        return { data: [], error };
      }

      // Now fetch product details for each cart item
      const enrichedItems = await Promise.all(
        (cartItems || []).map(async (item: any) => {
          let product = null;
          
          // Fetch marketplace product
          if (item.product_id) {
            const { data: mpProduct } = await supabase
              .from('products')
              .select('*')
              .eq('id', item.product_id)
              .single();
            product = mpProduct;
          }
          
          // Fetch digital product
          if (item.digital_product_id) {
            const { data: digProduct } = await supabase
              .from('digital_products')
              .select('*')
              .eq('id', item.digital_product_id)
              .single();
            product = digProduct;
          }

          return {
            ...item,
            product: product || {},
            digital_product: item.digital_product_id ? product : null
          };
        })
      );

      return { data: enrichedItems, error: null };
    } catch (err) {
      console.error('Cart fetch error:', err);
      return { data: [], error: err };
    }
  },

  async add(userId: string, productId: string, quantity: number, productType: 'marketplace' | 'digital' = 'marketplace') {
    const cartItem: any = {
      user_id: userId,
      quantity,
      product_type: productType,
    };
    
    // Set the appropriate product ID based on type
    if (productType === 'digital') {
      cartItem.digital_product_id = productId;
    } else {
      cartItem.product_id = productId;
    }
    
    return supabaseFetch('/cart_items', {
      method: 'POST',
      body: JSON.stringify(cartItem),
    });
  },

  async update(id: string, quantity: number) {
    return supabaseFetch(`/cart_items?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  },

  async delete(id: string) {
    return supabaseFetch(`/cart_items?id=eq.${id}`, {
      method: 'DELETE',
    });
  },

  async clearByUserId(userId: string) {
    return supabaseFetch(`/cart_items?user_id=eq.${userId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Orders API
 */
export const ordersDB = {
  async create(order: any) {
    return supabaseFetch('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  async getByUserId(userId: string) {
    return supabaseFetch<any[]>(
      `/orders?customer_id=eq.${userId}&select=*,order_items(*)&order=created_at.desc`
    );
  },

  async getById(id: string) {
    return supabaseFetch(
      `/orders?id=eq.${id}&select=*,order_items(*)` 
    );
  },

  async updateStatus(id: string, status: string) {
    return supabaseFetch(`/orders?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

/**
 * Digital Products API (Books, Courses, Services, Subscriptions)
 * NOTE: Uses a separate 'digital_products' table
 */
export const digitalProductsDB = {
  // Get all digital products with optional filters
  async getAll(filters?: {
    status?: string;
    category?: string;
    productType?: string;
    search?: string;
  }) {
    let endpoint = '/digital_products?select=*,publisher:users!publisher_id(*)';
    
    if (filters?.status) {
      endpoint += `&status=eq.${filters.status}`;
    }
    if (filters?.category) {
      endpoint += `&category=eq.${filters.category}`;
    }
    // Note: digital_products table doesn't have product_type column
    if (filters?.search) {
      endpoint += `&or=(title.ilike.%${filters.search}%,description.ilike.%${filters.search}%)`;
    }
    
    return supabaseFetch<any[]>(endpoint);
  },

  // Get digital product by ID
  async getById(id: string) {
    return supabaseFetch(`/digital_products?id=eq.${id}&select=*,publisher:users!publisher_id(*)`);
  },

  // Create new digital product
  async create(product: any) {
    return supabaseFetch('/digital_products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  // Update digital product
  async update(id: string, updates: any) {
    return supabaseFetch(`/digital_products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  // Delete digital product
  async delete(id: string) {
    return supabaseFetch(`/digital_products?id=eq.${id}`, {
      method: 'DELETE',
    });
  },

  // Get pending digital products
  async getPending() {
    // Query without join first to avoid FK issues, then manually join
    return supabaseFetch<any[]>('/digital_products?status=eq.pending&select=*&order=created_at.desc');
  },

  // Approve digital product
  async approve(id: string) {
    console.log('🔧 digitalProductsDB.approve called with id:', id);
    const result = await supabaseFetch(`/digital_products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'approved' }), // Changed from 'published' to 'approved' to match schema
    });
    console.log('🔧 digitalProductsDB.approve result:', JSON.stringify(result, null, 2));
    console.log('🔧 Has error?', !!result.error);
    console.log('🔧 Data:', result.data);
    return result;
  },

  // Reject digital product
  async reject(id: string, reason: string) {
    return supabaseFetch(`/digital_products?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        status: 'rejected',
        rejection_reason: reason 
      }),
    });
  },
};

/**
 * Users API
 */
export const usersDB = {
  async getById(id: string) {
    return supabaseFetch(`/users?id=eq.${id}&select=*`);
  },

  async getByAuthId(authId: string) {
    return supabaseFetch(`/users?auth_id=eq.${authId}&select=*`);
  },

  async create(user: any) {
    return supabaseFetch('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  },

  async update(id: string, updates: any) {
    return supabaseFetch(`/users?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },
};

/**
 * Verification Documents API
 */
export const verificationDocumentsDB = {
  // Get all pending verification documents (admin)
  async getPending() {
    return supabaseFetch<any[]>(
      '/seller_verification_documents?status=eq.pending&select=*&order=uploaded_at.desc'
    );
  },

  // Get all verification documents (admin)
  async getAll() {
    return supabaseFetch<any[]>(
      '/seller_verification_documents?select=*&order=uploaded_at.desc'
    );
  },

  // Get verification documents by user ID
  async getByUserId(userId: string) {
    return supabaseFetch<any[]>(
      `/seller_verification_documents?user_id=eq.${userId}&select=*&order=uploaded_at.desc`
    );
  },

  // Create verification document
  async create(document: any) {
    return supabaseFetch('/seller_verification_documents', {
      method: 'POST',
      body: JSON.stringify(document),
    });
  },

  // Update verification document
  async update(id: string, updates: any) {
    return supabaseFetch(`/seller_verification_documents?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  // Approve verification document
  async approve(id: string, reviewedBy: string) {
    try {
      console.log('🔄 Approving verification document:', id);
      
      // Update the verification document status
      const result = await supabaseFetch(`/seller_verification_documents?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: reviewedBy,
        }),
      });

      // Check for errors in the update
      if (result.error) {
        console.error('❌ Error updating verification document:', result.error);
        return { data: null, error: result.error };
      }

      console.log('✅ Verification document updated successfully');

      // Get the user_id from this document to update seller_profiles
      const docResult = await supabaseFetch<any[]>(
        `/seller_verification_documents?id=eq.${id}&select=user_id`
      );

      if (docResult.error) {
        console.error('❌ Error fetching user_id:', docResult.error);
        // Even if we can't get the user_id, the document was updated, so return success
        return result;
      }

      if (docResult.data && docResult.data.length > 0) {
        const userId = docResult.data[0].user_id;
        
        console.log('🔄 Updating seller profile for user:', userId);
        
        // Update seller_profiles verification status
        const profileResult = await supabaseFetch(`/seller_profiles?user_id=eq.${userId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            verification_status: 'verified',
            updated_at: new Date().toISOString(),
          }),
        });
        
        if (profileResult.error) {
          console.error('❌ Error updating seller profile:', profileResult.error);
          // Return the original result even if profile update failed
          return result;
        }
        
        console.log('✅ Updated seller profile verification status to verified');
      }

      return result;
    } catch (error) {
      console.error('❌ Error approving verification:', error);
      return { data: null, error: error };
    }
  },

  // Reject verification document
  async reject(id: string, reason: string, reviewedBy: string) {
    try {
      console.log('🔄 Rejecting verification document:', id);
      
      // Update the verification document status
      const result = await supabaseFetch(`/seller_verification_documents?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'rejected',
          rejection_reason: reason,
          reviewed_at: new Date().toISOString(),
          reviewed_by: reviewedBy,
        }),
      });

      // Check for errors in the update
      if (result.error) {
        console.error('❌ Error updating verification document:', result.error);
        return { data: null, error: result.error };
      }

      console.log('✅ Verification document rejected successfully');

      // Get the user_id from this document to update seller_profiles
      const docResult = await supabaseFetch<any[]>(
        `/seller_verification_documents?id=eq.${id}&select=user_id`
      );

      if (docResult.error) {
        console.error('❌ Error fetching user_id:', docResult.error);
        // Even if we can't get the user_id, the document was updated, so return success
        return result;
      }

      if (docResult.data && docResult.data.length > 0) {
        const userId = docResult.data[0].user_id;
        
        console.log('🔄 Updating seller profile for user:', userId);
        
        // Update seller_profiles verification status
        const profileResult = await supabaseFetch(`/seller_profiles?user_id=eq.${userId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            verification_status: 'rejected',
            updated_at: new Date().toISOString(),
          }),
        });
        
        if (profileResult.error) {
          console.error('❌ Error updating seller profile:', profileResult.error);
          // Return the original result even if profile update failed
          return result;
        }
        
        console.log('✅ Updated seller profile verification status to rejected');
      }

      return result;
    } catch (error) {
      console.error('❌ Error rejecting verification:', error);
      return { data: null, error: error };
    }
  },

  // Delete verification document
  async delete(id: string) {
    return supabaseFetch(`/seller_verification_documents?id=eq.${id}`, {
      method: 'DELETE',
    });
  },
};

export default {
  products: productsDB,
  digitalProducts: digitalProductsDB,
  sliders: slidersDB,
  promotedProducts: promotedProductsDB,
  cart: cartDB,
  orders: ordersDB,
  users: usersDB,
  verificationDocuments: verificationDocumentsDB,
  supabase, // Export the Supabase client directly for advanced queries
};