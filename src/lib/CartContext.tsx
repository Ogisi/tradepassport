import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, cartAPI } from './api';
import { toast } from 'sonner@2.0.3';

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (productId: string, quantity?: number, productType?: 'marketplace' | 'digital') => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load cart only after a sufficient delay to ensure auth token is set
  useEffect(() => {
    const timer = setTimeout(() => {
      // Double-check token exists before loading cart
      const token = localStorage.getItem('authToken');
      if (token) {
        loadCart();
      } else {
        console.warn('No auth token found, skipping cart load');
      }
    }, 500); // Longer delay to ensure auth is properly set
    
    return () => clearTimeout(timer);
  }, []);

  const loadCart = async () => {
    setLoading(true);
    try {
      const { cartDB } = await import('./supabaseClient');
      const { supabase, usersDB } = await import('./supabaseClient');
      
      // Get current user ID
      const { data: { session } } = await supabase.auth.getSession();
      const authUserId = session?.user?.id;
      
      if (!authUserId) {
        console.log('No user logged in, cart is empty');
        setItems([]);
        return;
      }
      
      // Get the mapped database user ID
      const userResult = await usersDB.getByAuthId(authUserId);
      if (userResult.error || !userResult.data || userResult.data.length === 0) {
        console.error('❌ Failed to get user mapping:', userResult.error);
        setItems([]);
        return;
      }
      
      const userId = userResult.data[0].id;
      console.log('📦 Loading cart for user:', userId, '(auth:', authUserId, ')');
      
      const result = await cartDB.getByUserId(userId);
      
      if (result.error) {
        console.error('❌ Failed to load cart:', result.error);
        setItems([]);
        return;
      }
      
      // Transform cart data to match CartItem interface
      const transformedItems = (result.data || []).map((item: any) => ({
        id: item.id,
        productId: item.product_id || item.digital_product_id, // Transform snake_case to camelCase
        quantity: item.quantity,
        product: item.product || item.digital_product || {} // Ensure product object exists
      }));
      
      console.log('✅ Cart loaded:', transformedItems.length, 'items');
      console.log('📝 Sample cart item:', transformedItems[0]); // Debug first item
      setItems(transformedItems);
    } catch (error) {
      console.error('Failed to load cart:', error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId: string, quantity: number = 1, productType: 'marketplace' | 'digital' = 'marketplace') => {
    console.log('🛒 Adding to cart:', { productId, quantity, productType });
    setLoading(true);
    try {
      const { cartDB, usersDB } = await import('./supabaseClient');
      const { supabase } = await import('./supabaseClient');
      
      // Get current user ID
      const { data: { session } } = await supabase.auth.getSession();
      const authUserId = session?.user?.id;
      
      if (!authUserId) {
        toast.error('Please log in to add items to cart');
        return;
      }
      
      // Get the mapped database user ID
      const userResult = await usersDB.getByAuthId(authUserId);
      if (userResult.error || !userResult.data || userResult.data.length === 0) {
        console.error('❌ Failed to get user mapping:', userResult.error);
        toast.error('Failed to add to cart - user not found');
        return;
      }
      
      const userId = userResult.data[0].id;
      console.log('🔍 Cart: User ID:', userId, 'Product ID:', productId, 'Type:', productType);
      
      // Check if item already exists in cart
      const existingItem = items.find(item => {
        if (productType === 'digital') {
          return item.product?.type !== 'marketplace' && item.productId === productId;
        } else {
          return item.product?.type === 'marketplace' && item.productId === productId;
        }
      });
      
      if (existingItem) {
        console.log('🔄 Updating existing item quantity');
        // Update quantity of existing item
        await updateQuantity(existingItem.id, existingItem.quantity + quantity);
        toast.success('Updated cart successfully!');
      } else {
        console.log('➕ Adding new item to cart via Supabase');
        // Add new item to cart
        const result = await cartDB.add(userId, productId, quantity, productType);
        
        if (result.error) {
          console.error('❌ Cart add failed:', result.error);
          toast.error('Failed to add to cart: ' + JSON.stringify(result.error));
          return;
        }
        
        console.log('✅ Cart item added:', result.data);
        toast.success('Added to cart successfully!');
      }
      
      // Refresh cart to ensure consistency
      await refreshCart();
    } catch (error) {
      console.error('❌ Failed to add to cart:', error);
      toast.error('Failed to add to cart');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    setLoading(true);
    try {
      const { cartDB } = await import('./supabaseClient');
      
      // Update in database
      const result = await cartDB.update(itemId, quantity);
      
      if (result.error) {
        console.error('❌ Failed to update quantity:', result.error);
        toast.error('Failed to update cart');
        return;
      }
      
      console.log('✅ Quantity updated in database');
      
      // Refresh cart to get latest data
      await refreshCart();
      toast.success('Cart updated successfully!');
    } catch (error) {
      console.error('Failed to update cart:', error);
      toast.error('Failed to update cart');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId: string) => {
    setLoading(true);
    try {
      const { cartDB } = await import('./supabaseClient');
      
      console.log('🗑️ Removing item from cart:', itemId);
      
      // Remove from database
      const result = await cartDB.delete(itemId);
      
      if (result.error) {
        console.error('❌ Failed to remove from cart:', result.error);
        toast.error('Failed to remove from cart');
        return;
      }
      
      console.log('✅ Item removed from database');
      
      // Update local state immediately for better UX
      setItems(prev => prev.filter(item => item.id !== itemId));
      toast.success('Removed from cart successfully!');
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      toast.error('Failed to remove from cart');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      const { supabase } = await import('./supabaseClient');
      
      // Get current user
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      
      if (userId) {
        // Clear cart from database
        const { data: userData } = await supabase
          .from('users')
          .select('id')
          .eq('auth_id', userId)
          .single();
        
        if (userData?.id) {
          console.log('🗑️ Clearing cart from database for user:', userData.id);
          const { error } = await supabase
            .from('cart_items')
            .delete()
            .eq('user_id', userData.id);
          
          if (error) {
            console.error('Error clearing cart from database:', error);
          } else {
            console.log('✅ Cart cleared from database');
          }
        }
      }
      
      // Also clear localStorage (for backward compatibility)
      await cartAPI.clearCart();
      
      setItems([]);
      toast.success('Cart cleared successfully!');
    } catch (error) {
      console.error('Failed to clear cart:', error);
      toast.error('Failed to clear cart');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const refreshCart = async () => {
    await loadCart();
  };

  const value = {
    items,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalItems,
    getTotalPrice,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}