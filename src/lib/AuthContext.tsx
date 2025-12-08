import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from './supabaseClient';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isSeller: boolean;
  isProductSeller?: boolean;
  isBookSeller?: boolean;
  isAdmin?: boolean;
  country?: string;
  profileImage?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithProvider: (provider: 'google' | 'facebook') => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isSeller?: boolean;
  }) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
  hasMultipleRoles: boolean;
  updateUser: (updates: Partial<User>) => void;
  refreshUser: () => Promise<void>; // Add refresh function
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

// Helper function to map database row to User object
function mapDbUserToUser(dbUser: any): User {
  return {
    id: dbUser.id,
    email: dbUser.email,
    firstName: dbUser.first_name || dbUser.firstName || 'User',
    lastName: dbUser.last_name || dbUser.lastName || '',
    isSeller: dbUser.is_product_seller || dbUser.isProductSeller || dbUser.is_book_seller || dbUser.isBookSeller || false,
    isProductSeller: dbUser.is_product_seller || dbUser.isProductSeller || false,
    isBookSeller: dbUser.is_book_seller || dbUser.isBookSeller || false,
    isAdmin: dbUser.is_admin || dbUser.isAdmin || false,
    country: dbUser.country || '',
    profileImage: dbUser.profile_image || dbUser.profileImage || '',
  };
}

// Helper function to create missing user record
async function createMissingUserRecord(authUser: any): Promise<User | null> {
  console.log('🔧 Creating missing user record for:', authUser.email);
  
  const userData = {
    id: authUser.id,
    auth_id: authUser.id, // CRITICAL: Set auth_id for RLS policies
    email: authUser.email || '',
    first_name: authUser.user_metadata?.first_name || 
                authUser.user_metadata?.full_name?.split(' ')[0] || 
                authUser.user_metadata?.name?.split(' ')[0] || 
                authUser.email?.split('@')[0] || 
                'User',
    last_name: authUser.user_metadata?.last_name ||
               authUser.user_metadata?.full_name?.split(' ').slice(1).join(' ') || 
               authUser.user_metadata?.name?.split(' ').slice(1).join(' ') || 
               '',
    is_product_seller: false,
    is_book_seller: false,
    is_admin: false,
    profile_image: authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture || '',
  };

  const { data, error } = await supabase
    .from('users')
    .insert([userData])
    .select()
    .single();

  if (error) {
    console.error('❌ Error creating user record:', error);
    return null;
  }

  console.log('✅ User record created successfully');
  return mapDbUserToUser(data);
}

// Helper function to fetch or create user
async function fetchOrCreateUser(authUserId: string, authUser: any): Promise<User | null> {
  // Try to fetch existing user
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUserId)
    .single();

  if (userError) {
    if (userError.code === 'PGRST116') {
      // User doesn't exist, create it
      console.log('🆕 User not found in database, creating...');
      return await createMissingUserRecord(authUser);
    } else {
      console.error('❌ Error fetching user:', userError);
      return null;
    }
  }

  if (userData) {
    return mapDbUserToUser(userData);
  }

  return null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on app start
    const checkAuth = async () => {
      try {
        console.log('🔐 Checking authentication status...');
        
        // Check Supabase session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ Error getting session:', error);
          setLoading(false);
          return;
        }

        if (session?.user) {
          console.log('✅ User session found:', session.user.email);
          
          // Fetch or create user data
          const mappedUser = await fetchOrCreateUser(session.user.id, session.user);
          
          if (mappedUser) {
            console.log('✅ User data loaded:', mappedUser.email);
            setUser(mappedUser);
          } else {
            console.error('❌ Failed to load or create user data');
          }
        } else {
          console.log('ℹ️ No active session - user not logged in');
        }
      } catch (error) {
        console.error('❌ Auth check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 Auth state changed:', event);
      
      if (event === 'SIGNED_OUT') {
        setUser(null);
      } else if (event === 'SIGNED_IN' && session?.user) {
        // Fetch or create user data when signed in
        const mappedUser = await fetchOrCreateUser(session.user.id, session.user);
        
        if (mappedUser) {
          setUser(mappedUser);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      console.log('🔐 Attempting login for:', email);

      // Sign in with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Login error:', error.message);
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('No user returned from login');
      }

      console.log('✅ Login successful:', data.user.email);

      // Fetch or create user data from database
      const mappedUser = await fetchOrCreateUser(data.user.id, data.user);

      if (!mappedUser) {
        throw new Error('Failed to load user profile. Please contact support.');
      }

      setUser(mappedUser);
      console.log('✅ User data set:', mappedUser.email);
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithProvider = async (provider: 'google' | 'facebook') => {
    try {
      console.log(`🔐 Attempting ${provider} login...`);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: `${window.location.origin}?page=home`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        console.error(`❌ ${provider} login error:`, error.message);
        
        // Provide more specific error messages
        if (error.message.includes('not enabled')) {
          throw new Error(`${provider} login is not enabled. Please contact the administrator.`);
        } else if (error.message.includes('redirect')) {
          throw new Error('Authentication redirect configuration error. Please contact support.');
        }
        
        throw new Error(error.message);
      }

      console.log(`✅ ${provider} login initiated`);
    } catch (error: any) {
      console.error(`❌ ${provider} login failed:`, error);
      throw error;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isSeller?: boolean;
  }) => {
    setLoading(true);
    try {
      console.log('🔐 Attempting registration for:', userData.email);

      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            first_name: userData.firstName,
            last_name: userData.lastName,
          },
        },
      });

      if (authError) {
        console.error('❌ Registration error:', authError.message);
        throw new Error(authError.message);
      }

      if (!authData.user) {
        throw new Error('No user returned from registration');
      }

      console.log('✅ Auth registration successful:', authData.user.email);

      // Create user record in users table with CORRECT column names (snake_case)
      const { data: dbUser, error: dbError } = await supabase
        .from('users')
        .insert([
          {
            id: authData.user.id,
            auth_id: authData.user.id,       // CRITICAL: Set auth_id for RLS policies
            email: userData.email,
            first_name: userData.firstName,  // Use snake_case!
            last_name: userData.lastName,    // Use snake_case!
            is_product_seller: userData.isSeller || false,  // Use snake_case!
            is_book_seller: false,           // Use snake_case!
            is_admin: false,                 // Use snake_case!
          },
        ])
        .select()
        .single();

      if (dbError) {
        console.error('❌ Error creating user record:', dbError);
        console.error('Details:', dbError.message, dbError.hint);
        
        // Try to fetch the user anyway (might have been created by trigger)
        const mappedUser = await fetchOrCreateUser(authData.user.id, authData.user);
        if (mappedUser) {
          setUser(mappedUser);
          console.log('✅ Registration complete (user fetched):', mappedUser.email);
          return;
        }
        
        // Provide helpful error message based on error code
        if (dbError.code === '42501' || dbError.message.includes('policy')) {
          throw new Error(
            'Database setup incomplete. The signup policy is missing. ' +
            'Please run the fix script in /supabase/COMPREHENSIVE_SIGNUP_FIX.sql ' +
            'or go to ?page=signup-diagnostic for help.'
          );
        } else if (dbError.code === '23505') {
          throw new Error('An account with this email already exists. Try logging in instead.');
        } else {
          throw new Error(`Failed to create user profile: ${dbError.message}`);
        }
      }

      // Set user state
      const newUser = mapDbUserToUser(dbUser);
      setUser(newUser);
      console.log('✅ Registration complete:', newUser.email);
    } catch (error: any) {
      console.error('❌ Registration failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      console.log('🔐 Logging out...');
      
      // Get current user before logout
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      
      // Clear cart from database before logout
      if (userId && user?.id) {
        console.log('🗑️ Clearing cart before logout...');
        try {
          const { error: cartError } = await supabase
            .from('cart_items')
            .delete()
            .eq('user_id', user.id);
          
          if (cartError) {
            console.error('⚠️ Error clearing cart:', cartError);
          } else {
            console.log('✅ Cart cleared');
          }
        } catch (cartErr) {
          console.error('⚠️ Failed to clear cart:', cartErr);
        }
      }
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('❌ Logout error:', error.message);
        throw new Error(error.message);
      }

      // Clear localStorage cart as well
      localStorage.removeItem('mockCart');

      setUser(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const refreshUser = async () => {
    try {
      console.log('🔄 Refreshing user data from database...');
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('❌ Session error during refresh:', sessionError);
        return;
      }
      
      if (session?.user) {
        console.log('✅ Session found, fetching latest user data...');
        
        // Fetch fresh user data from database
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
          
        if (userError) {
          console.error('❌ Error fetching user during refresh:', userError);
          return;
        }
        
        if (userData) {
          const mappedUser = mapDbUserToUser(userData);
          console.log('✅ User data refreshed successfully:', {
            email: mappedUser.email,
            isProductSeller: mappedUser.isProductSeller,
            isBookSeller: mappedUser.isBookSeller,
            isSeller: mappedUser.isSeller
          });
          setUser(mappedUser);
        }
      } else {
        console.warn('⚠️ No active session during refresh');
      }
    } catch (error) {
      console.error('❌ Failed to refresh user:', error);
    }
  };

  const isLoggedIn = user !== null;
  const hasMultipleRoles = user ? (user.isProductSeller && user.isBookSeller) || false : false;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        loginWithProvider,
        register,
        logout,
        isLoggedIn,
        hasMultipleRoles,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}