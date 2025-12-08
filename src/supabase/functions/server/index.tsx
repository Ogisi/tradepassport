import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import * as dhl from "./dhl_service.tsx";
import * as flutterwave from "./flutterwave_service.tsx";
import * as payments from "./payments_service.tsx";

const app = new Hono();

// Get environment variables
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';

// Authentication middleware for protected routes
const authenticateRequest = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  
  // For development, be very permissive with authentication
  if (!authHeader) {
    console.log('No auth header found');
    return c.json({ code: 401, message: 'Invalid JWT' }, 401);
  }
  
  // Allow any Bearer token in development
  if (!authHeader.startsWith('Bearer ')) {
    console.log('Invalid auth header format:', authHeader);
    return c.json({ code: 401, message: 'Invalid JWT' }, 401);
  }
  
  console.log('Auth header accepted:', authHeader.substring(0, 20) + '...');
  await next();
};

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods with explicit OPTIONS support
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "x-client-info", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    exposeHeaders: ["Content-Length", "Content-Type"],
    maxAge: 600,
    credentials: false,
  }),
);

// Explicit OPTIONS handler for all routes
app.options("/*", (c) => {
  return c.text("", 204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-client-info, apikey",
    "Access-Control-Max-Age": "600",
  });
});

// Health check endpoint - NO AUTHENTICATION REQUIRED
app.get("/make-server-b858397b/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Authentication endpoints
app.post("/make-server-b858397b/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    // Mock authentication - in production would verify against real auth system
    if (email && password) {
      const mockUser = {
        id: Date.now().toString(),
        email,
        firstName: email.split('@')[0],
        lastName: 'User',
        isSeller: email.includes('seller') || email.includes('kwame')
      };
      
      const token = `mock-jwt-${Date.now()}`;
      
      return c.json({ 
        user: mockUser, 
        token,
        success: true 
      });
    }
    
    return c.json({ error: 'Invalid credentials' }, 401);
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

app.post("/make-server-b858397b/auth/register", async (c) => {
  try {
    const userData = await c.req.json();
    
    const newUser = {
      id: Date.now().toString(),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      isSeller: userData.isSeller || false
    };
    
    const token = `mock-jwt-${Date.now()}`;
    
    return c.json({ 
      user: newUser, 
      token,
      success: true 
    });
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'Registration failed' }, 500);
  }
});

app.post("/make-server-b858397b/auth/logout", async (c) => {
  return c.json({ success: true });
});

app.get("/make-server-b858397b/auth/profile", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'No valid token provided' }, 401);
    }
    
    // Mock user profile
    const mockUser = {
      id: '1',
      email: 'kwame@example.com',
      firstName: 'Kwame',
      lastName: 'Asante',
      isSeller: true
    };
    
    return c.json(mockUser);
  } catch (error) {
    console.error('Profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Products API endpoints
app.get("/make-server-b858397b/products", async (c) => {
  try {
    const category = c.req.query('category');
    const search = c.req.query('search');
    
    // Get products from KV store
    let products = await kv.get('products') || [];
    
    // Only show published products (not pending or rejected)
    products = products.filter((p: any) => p.status === 'published' || !p.status);
    
    // Filter by category if specified
    if (category && category !== 'all') {
      products = products.filter((p: any) => 
        p.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // Filter by search if specified
    if (search) {
      products = products.filter((p: any) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    return c.json({ products, total: products.length });
  } catch (error) {
    console.error('Error fetching products:', error);
    return c.json({ error: 'Failed to fetch products' }, 500);
  }
});

app.get("/make-server-b858397b/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const products = await kv.get('products') || [];
    const product = products.find((p: any) => p.id === id);
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    return c.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return c.json({ error: 'Failed to fetch product' }, 500);
  }
});

app.post("/make-server-b858397b/products", async (c) => {
  try {
    const productData = await c.req.json();
    const products = await kv.get('products') || [];
    
    const newProduct = {
      ...productData,
      id: Date.now().toString(),
      productType: 'marketplace', // Mark as marketplace product
      rating: 0,
      reviews: 0,
      status: 'pending', // pending, published, rejected - requires admin approval
      createdAt: new Date().toISOString()
    };
    
    console.log('Creating marketplace product:', { name: productData.name, status: newProduct.status });
    
    products.push(newProduct);
    await kv.set('products', products);
    
    return c.json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    return c.json({ error: 'Failed to create product' }, 500);
  }
});

// Cart API endpoints
app.get("/make-server-b858397b/cart", authenticateRequest, async (c) => {
  try {
    const userId = c.req.header('user-id') || 'anonymous';
    const cart = await kv.get(`cart:${userId}`) || [];
    return c.json(cart);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return c.json({ error: 'Failed to fetch cart' }, 500);
  }
});

app.post("/make-server-b858397b/cart", authenticateRequest, async (c) => {
  try {
    const { productId, quantity } = await c.req.json();
    const userId = c.req.header('user-id') || 'anonymous';
    
    const products = await kv.get('products') || [];
    const product = products.find((p: any) => p.id === productId);
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    const cart = await kv.get(`cart:${userId}`) || [];
    
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex((item: any) => item.productId === productId);
    
    if (existingItemIndex >= 0) {
      // Update quantity if item exists
      cart[existingItemIndex].quantity += quantity;
      await kv.set(`cart:${userId}`, cart);
      return c.json(cart[existingItemIndex]);
    } else {
      // Add new item to cart
      const newItem = {
        id: Date.now().toString(),
        productId,
        quantity,
        product
      };
      cart.push(newItem);
      await kv.set(`cart:${userId}`, cart);
      return c.json(newItem);
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    return c.json({ error: 'Failed to add to cart' }, 500);
  }
});

app.put("/make-server-b858397b/cart/:id", authenticateRequest, async (c) => {
  try {
    const itemId = c.req.param('id');
    const { quantity } = await c.req.json();
    const userId = c.req.header('user-id') || 'anonymous';
    
    const cart = await kv.get(`cart:${userId}`) || [];
    const updatedCart = cart.map((item: any) => 
      item.id === itemId ? { ...item, quantity } : item
    );
    
    await kv.set(`cart:${userId}`, updatedCart);
    
    const updatedItem = updatedCart.find((item: any) => item.id === itemId);
    return c.json(updatedItem);
  } catch (error) {
    console.error('Error updating cart:', error);
    return c.json({ error: 'Failed to update cart' }, 500);
  }
});

app.delete("/make-server-b858397b/cart/:id", authenticateRequest, async (c) => {
  try {
    const itemId = c.req.param('id');
    const userId = c.req.header('user-id') || 'anonymous';
    
    const cart = await kv.get(`cart:${userId}`) || [];
    const updatedCart = cart.filter((item: any) => item.id !== itemId);
    
    await kv.set(`cart:${userId}`, updatedCart);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error removing from cart:', error);
    return c.json({ error: 'Failed to remove from cart' }, 500);
  }
});

app.delete("/make-server-b858397b/cart", authenticateRequest, async (c) => {
  try {
    const userId = c.req.header('user-id') || 'anonymous';
    
    // Clear the entire cart
    await kv.set(`cart:${userId}`, []);
    
    console.log('Cart cleared for user:', userId);
    return c.json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Error clearing cart:', error);
    return c.json({ error: 'Failed to clear cart' }, 500);
  }
});

// Seller management endpoints
app.post("/make-server-b858397b/sellers/register", async (c) => {
  try {
    const sellerData = await c.req.json();
    const sellers = await kv.get('sellers') || [];
    
    const newSeller = {
      ...sellerData,
      id: Date.now().toString(),
      status: 'pending', // pending, approved, rejected
      verificationStatus: 'documents_required',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    sellers.push(newSeller);
    await kv.set('sellers', sellers);
    
    return c.json(newSeller);
  } catch (error) {
    console.error('Error registering seller:', error);
    return c.json({ error: 'Failed to register seller' }, 500);
  }
});

app.get("/make-server-b858397b/sellers/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const sellers = await kv.get('sellers') || [];
    const seller = sellers.find((s: any) => s.id === id);
    
    if (!seller) {
      return c.json({ error: 'Seller not found' }, 404);
    }
    
    return c.json(seller);
  } catch (error) {
    console.error('Error fetching seller:', error);
    return c.json({ error: 'Failed to fetch seller' }, 500);
  }
});

// Orders management
app.get("/make-server-b858397b/orders", authenticateRequest, async (c) => {
  try {
    
    const sellerId = c.req.query('sellerId');
    const orders = await kv.get('orders') || [];
    
    let filteredOrders = orders;
    if (sellerId) {
      filteredOrders = orders.filter((order: any) => 
        order.items?.some((item: any) => item.sellerId === sellerId)
      );
    }
    
    // If no orders in database, return mock data
    if (filteredOrders.length === 0) {
      filteredOrders = [
        {
          id: 'ORD-001',
          customerId: 'CUST-001',
          items: [
            {
              id: 'item-1',
              productId: '1',
              quantity: 2,
              product: {
                id: '1',
                name: 'Handwoven Kente Cloth',
                price: 89.99
              }
            }
          ],
          total: 179.98,
          status: 'pending',
          createdAt: '2024-02-15T10:30:00Z'
        },
        {
          id: 'ORD-002',
          customerId: 'CUST-002',
          items: [
            {
              id: 'item-2',
              productId: '2',
              quantity: 1,
              product: {
                id: '2',
                name: 'Premium Cocoa Beans',
                price: 95.00
              }
            }
          ],
          total: 95.00,
          status: 'delivered',
          createdAt: '2024-02-14T15:20:00Z'
        }
      ];
    }
    
    return c.json(filteredOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

app.post("/make-server-b858397b/orders", authenticateRequest, async (c) => {
  try {
    const orderData = await c.req.json();
    console.log('Creating order:', orderData);
    
    const orders = await kv.get('orders') || [];
    
    const newOrder = {
      ...orderData,
      id: `TP-${Date.now()}`,
      status: 'pending', // pending, processing, shipped, delivered, cancelled
      paymentStatus: 'held', // held, released, refunded
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    await kv.set('orders', orders);
    
    console.log('Order created successfully:', newOrder.id);
    return c.json(newOrder);
  } catch (error) {
    console.error('Error creating order:', error);
    return c.json({ error: 'Failed to create order' }, 500);
  }
});

// Shipping API endpoints - DHL Integration
app.post("/make-server-b858397b/shipping/rates", async (c) => {
  try {
    const { toCountry, toPostalCode, toCity, items } = await c.req.json();
    console.log('Calculating shipping rates for:', { toCountry, toPostalCode, toCity });
    
    // Convert country name to ISO code
    const toCountryCode = dhl.getCountryCode(toCountry);
    const fromCountryCode = 'NG'; // Default seller location (Nigeria)
    const fromPostalCode = '100001'; // Default (Lagos)
    
    // Estimate package weight based on items
    const weight = dhl.estimatePackageWeight(items || []);
    
    const rates = await dhl.getShippingRates({
      fromCountryCode,
      fromPostalCode,
      toCountryCode,
      toPostalCode: toPostalCode || '00000',
      weight,
      length: 30,
      width: 20,
      height: 15
    });
    
    return c.json(rates);
  } catch (error) {
    console.error('Error calculating shipping rates:', error);
    return c.json({ error: 'Failed to calculate shipping rates', message: String(error) }, 500);
  }
});

app.post("/make-server-b858397b/shipping/create", authenticateRequest, async (c) => {
  try {
    const { orderId, toAddress, items, serviceCode } = await c.req.json();
    console.log('Creating shipment for order:', orderId);
    
    // Default seller address (would come from seller profile in production)
    const fromAddress = {
      name: 'Kwame Asante',
      company: 'Kwame Textiles',
      street: '123 Balogun Street',
      city: 'Lagos',
      postalCode: '100001',
      countryCode: 'NG',
      phone: '+234 800 123 4567',
      email: 'kwame@example.com'
    };
    
    // Convert destination country to ISO code
    const toCountryCode = dhl.getCountryCode(toAddress.country);
    
    // Prepare packages data
    const packages = items.map((item: any) => ({
      weight: 1, // Default weight per item
      length: 30,
      width: 20,
      height: 15,
      description: item.product?.name || 'African Goods',
      value: item.price || item.product?.price || 100
    }));
    
    const shipment = await dhl.createShipment({
      orderId,
      fromAddress,
      toAddress: {
        name: toAddress.fullName,
        company: toAddress.company || '',
        street: toAddress.street,
        city: toAddress.city,
        postalCode: toAddress.postalCode || '00000',
        countryCode: toCountryCode,
        phone: toAddress.phone,
        email: toAddress.email
      },
      packages,
      serviceCode: serviceCode || 'P'
    });
    
    // Update order with tracking information
    if (shipment.success) {
      const orders = await kv.get('orders') || [];
      const orderIndex = orders.findIndex((o: any) => o.id === orderId);
      if (orderIndex >= 0) {
        orders[orderIndex] = {
          ...orders[orderIndex],
          trackingNumber: shipment.trackingNumber,
          shipmentId: shipment.shipmentId,
          labelUrl: shipment.labelUrl,
          status: 'shipped',
          shippedAt: new Date().toISOString()
        };
        await kv.set('orders', orders);
      }
    }
    
    return c.json(shipment);
  } catch (error) {
    console.error('Error creating shipment:', error);
    return c.json({ error: 'Failed to create shipment', message: String(error) }, 500);
  }
});

app.get("/make-server-b858397b/shipping/track/:trackingNumber", async (c) => {
  try {
    const trackingNumber = c.req.param('trackingNumber');
    console.log('Tracking shipment:', trackingNumber);
    
    const tracking = await dhl.trackShipment(trackingNumber);
    
    return c.json(tracking);
  } catch (error) {
    console.error('Error tracking shipment:', error);
    return c.json({ error: 'Failed to track shipment', message: String(error) }, 500);
  }
});

// Analytics endpoints
app.get("/make-server-b858397b/analytics/dashboard", authenticateRequest, async (c) => {
  try {
    
    const sellerId = c.req.query('sellerId');
    
    // Mock analytics data - in production this would calculate from real data
    const analytics = {
      totalRevenue: '$12,456',
      totalOrders: 89,
      totalCustomers: 67,
      avgOrderValue: '$139.95',
      revenueChange: '+12.5%',
      ordersChange: '+8.3%',
      customersChange: '+15.2%',
      avgOrderChange: '-2.1%',
      pageViews: 2847,
      conversionRate: '3.2%',
      returnRate: '1.8%',
      topProducts: [
        { name: 'Handwoven Kente Cloth', revenue: '$1,245', sales: 23, views: 2847 },
        { name: 'Traditional Ankara Dress', revenue: '$987', sales: 18, views: 1923 },
        { name: 'Beaded Jewelry Set', revenue: '$654', sales: 15, views: 1456 }
      ]
    };
    
    return c.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return c.json({ error: 'Failed to fetch analytics' }, 500);
  }
});

// Shipping API endpoints
app.post("/make-server-b858397b/shipping/rates", authenticateRequest, async (c) => {
  try {
    const { toCountry, toPostalCode, toCity, items } = await c.req.json();
    console.log('Getting shipping rates for:', { toCountry, toPostalCode, toCity });
    
    // Convert country name to ISO code
    const toCountryCode = dhl.getCountryCode(toCountry);
    const fromCountryCode = 'NG'; // Default seller location (Nigeria/Ghana)
    const fromPostalCode = '100001';
    
    // Estimate package weight based on items
    const weight = dhl.estimatePackageWeight(items);
    
    // Get rates from DHL
    const ratesData = await dhl.getShippingRates({
      fromCountryCode,
      fromPostalCode,
      toCountryCode,
      toPostalCode: toPostalCode || '00000',
      weight
    });
    
    return c.json(ratesData);
  } catch (error) {
    console.error('Error getting shipping rates:', error);
    return c.json({ error: 'Failed to get shipping rates' }, 500);
  }
});

app.post("/make-server-b858397b/shipping/create", authenticateRequest, async (c) => {
  try {
    const { orderId, toAddress, items, serviceCode } = await c.req.json();
    console.log('Creating shipment for order:', orderId);
    
    // Default seller address (would come from seller profile in production)
    const fromAddress = {
      name: 'TradePassport Seller',
      company: 'TradePassport',
      street: '1 Marina Road',
      city: 'Lagos',
      postalCode: '100001',
      countryCode: 'NG',
      phone: '+234-800-000-0000',
      email: 'seller@tradepassport.com'
    };
    
    const toCountryCode = dhl.getCountryCode(toAddress.country);
    
    // Create shipment packages
    const packages = [{
      weight: dhl.estimatePackageWeight(items),
      length: 30,
      width: 20,
      height: 15,
      description: items.map((item: any) => item.product?.name || 'Product').join(', ').substring(0, 50),
      value: items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    }];
    
    const shipmentData = await dhl.createShipment({
      orderId,
      fromAddress,
      toAddress: {
        ...toAddress,
        countryCode: toCountryCode,
        company: ''
      },
      packages,
      serviceCode: serviceCode || 'P'
    });
    
    // Update order with tracking information
    if (shipmentData.success && shipmentData.trackingNumber) {
      const orders = await kv.get('orders') || [];
      const orderIndex = orders.findIndex((o: any) => o.id === orderId);
      
      if (orderIndex >= 0) {
        orders[orderIndex] = {
          ...orders[orderIndex],
          trackingNumber: shipmentData.trackingNumber,
          shipmentId: shipmentData.shipmentId,
          shippingLabel: shipmentData.labelUrl,
          updatedAt: new Date().toISOString()
        };
        await kv.set('orders', orders);
      }
    }
    
    return c.json(shipmentData);
  } catch (error) {
    console.error('Error creating shipment:', error);
    return c.json({ error: 'Failed to create shipment' }, 500);
  }
});

app.get("/make-server-b858397b/shipping/track/:trackingNumber", authenticateRequest, async (c) => {
  try {
    const trackingNumber = c.req.param('trackingNumber');
    console.log('Tracking shipment:', trackingNumber);
    
    const trackingData = await dhl.trackShipment(trackingNumber);
    
    return c.json(trackingData);
  } catch (error) {
    console.error('Error tracking shipment:', error);
    return c.json({ error: 'Failed to track shipment' }, 500);
  }
});

// Flutterwave Payment API endpoints
app.post("/make-server-b858397b/payments/initialize", authenticateRequest, async (c) => {
  try {
    const { amount, currency, email, name, phone, orderId, redirectUrl, metadata } = await c.req.json();
    console.log('💳 Initializing payment:', { amount, currency, orderId, redirectUrl });
    
    const paymentData = await flutterwave.initializePayment({
      amount,
      currency,
      email,
      name,
      phone,
      orderId,
      redirectUrl: redirectUrl || 'https://tradepassport.com/order-confirmation',
      metadata
    });
    
    console.log('💳 Payment initialization response:', paymentData);
    
    // Normalize the response to ensure consistent field names
    const response = {
      success: paymentData.success,
      paymentUrl: paymentData.paymentUrl || paymentData.link,
      paymentLink: paymentData.paymentUrl || paymentData.link, // Alias for backward compatibility
      reference: paymentData.reference || orderId,
      isMock: paymentData.isMock || false,
      ...paymentData
    };
    
    return c.json(response);
  } catch (error) {
    console.error('❌ Error initializing payment:', error);
    return c.json({ 
      success: false,
      error: 'Failed to initialize payment',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

app.get("/make-server-b858397b/payments/verify/:transactionId", authenticateRequest, async (c) => {
  try {
    const transactionId = c.req.param('transactionId');
    console.log('Verifying payment:', transactionId);
    
    const verificationData = await flutterwave.verifyPayment(transactionId);
    
    return c.json(verificationData);
  } catch (error) {
    console.error('Error verifying payment:', error);
    return c.json({ error: 'Failed to verify payment' }, 500);
  }
});

app.post("/make-server-b858397b/payments/webhook", async (c) => {
  try {
    const signature = c.req.header('verif-hash');
    const body = await c.req.text();
    
    // Verify webhook signature
    if (signature && !flutterwave.verifyWebhookSignature(signature, body)) {
      console.error('Invalid webhook signature');
      return c.json({ error: 'Invalid signature' }, 401);
    }
    
    const event = JSON.parse(body);
    console.log('Processing webhook:', event.event);
    
    const result = await flutterwave.handleWebhook(event);
    
    // Update order status based on webhook
    if (result.type === 'payment_success' && result.reference) {
      const orders = await kv.get('orders') || [];
      const orderIndex = orders.findIndex((o: any) => o.id === result.reference);
      
      if (orderIndex >= 0) {
        orders[orderIndex] = {
          ...orders[orderIndex],
          paymentStatus: 'completed',
          transactionId: result.transactionId,
          updatedAt: new Date().toISOString()
        };
        await kv.set('orders', orders);
      }
    }
    
    return c.json({ status: 'success', result });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return c.json({ error: 'Webhook processing failed' }, 500);
  }
});

app.post("/make-server-b858397b/payments/calculate-commission", async (c) => {
  try {
    const { amount, currency, isBook } = await c.req.json();
    
    const payout = flutterwave.calculateSellerPayout(amount, currency, isBook);
    
    return c.json(payout);
  } catch (error) {
    console.error('Error calculating commission:', error);
    return c.json({ error: 'Failed to calculate commission' }, 500);
  }
});

// Books API endpoints
app.get("/make-server-b858397b/books", async (c) => {
  try {
    const genre = c.req.query('genre');
    const format = c.req.query('format');
    const country = c.req.query('country');
    const sellerId = c.req.query('sellerId');
    
    let books = await kv.get('books') || [];
    
    console.log(`Fetching books - Total in DB: ${books.length}, Seller filter: ${sellerId}`);
    
    // Filter by seller ID if provided (for seller dashboard)
    if (sellerId) {
      books = books.filter((b: any) => b.sellerId === sellerId);
      console.log(`Filtered by sellerId ${sellerId}: ${books.length} books`);
    } else {
      // Only show published books to public
      books = books.filter((b: any) => b.status === 'published' || !b.status);
    }
    
    // Filter books
    if (genre && genre !== 'all') {
      books = books.filter((b: any) => b.genre === genre);
    }
    if (format && format !== 'all') {
      books = books.filter((b: any) => b.format === format || b.format === 'Both');
    }
    if (country && country !== 'all') {
      books = books.filter((b: any) => b.country === country);
    }
    
    return c.json({ books, total: books.length });
  } catch (error) {
    console.error('Error fetching books:', error);
    return c.json({ error: 'Failed to fetch books' }, 500);
  }
});

app.post("/make-server-b858397b/books", authenticateRequest, async (c) => {
  try {
    const bookData = await c.req.json();
    const books = await kv.get('books') || [];
    
    const newBook = {
      ...bookData,
      id: `book-${Date.now()}`,
      productType: 'book', // Mark as book
      rating: 0,
      reviews: 0,
      sales: 0,
      revenue: 0,
      createdAt: new Date().toISOString(),
      status: 'pending', // pending, published, rejected - requires admin approval
      // Ensure seller info is captured
      sellerId: bookData.sellerId || 'unknown',
      sellerName: bookData.sellerName || bookData.author,
      sellerEmail: bookData.sellerEmail || ''
    };
    
    console.log('Creating new book:', newBook);
    
    books.push(newBook);
    await kv.set('books', books);
    
    console.log(`Book created successfully. Total books in DB: ${books.length}`);
    
    return c.json(newBook);
  } catch (error) {
    console.error('Error creating book:', error);
    return c.json({ error: 'Failed to create book' }, 500);
  }
});

// Digital Products API endpoints (includes books, courses, services, subscriptions)
app.get("/make-server-b858397b/digital-products", async (c) => {
  try {
    const productType = c.req.query('productType');
    const genre = c.req.query('genre');
    const sellerId = c.req.query('sellerId');
    
    // Get both books and digital products
    let books = await kv.get('books') || [];
    let digitalProducts = await kv.get('digital-products') || [];
    
    // Ensure all books have productType
    books = books.map((b: any) => ({ ...b, productType: b.productType || 'book' }));
    
    // Combine all products
    let allProducts = [...books, ...digitalProducts];
    
    // Only show published products to public (unless filtered by seller, for seller dashboard)
    if (!sellerId) {
      allProducts = allProducts.filter((p: any) => p.status === 'published' || !p.status);
    }
    
    console.log(`Fetching digital products - Total: ${allProducts.length}, Type filter: ${productType}, Seller: ${sellerId}`);
    
    // Filter by seller ID if provided
    if (sellerId) {
      allProducts = allProducts.filter((p: any) => p.sellerId === sellerId);
      console.log(`Filtered by sellerId ${sellerId}: ${allProducts.length} products`);
    }
    
    // Filter by product type
    if (productType && productType !== 'all') {
      allProducts = allProducts.filter((p: any) => p.productType === productType);
    }
    
    // Filter by genre
    if (genre && genre !== 'all') {
      allProducts = allProducts.filter((p: any) => p.genre === genre);
    }
    
    return c.json({ products: allProducts, total: allProducts.length });
  } catch (error) {
    console.error('Error fetching digital products:', error);
    return c.json({ error: 'Failed to fetch digital products' }, 500);
  }
});

app.post("/make-server-b858397b/digital-products", authenticateRequest, async (c) => {
  try {
    const productData = await c.req.json();
    const productType = productData.productType || 'book';
    
    console.log('Creating digital product:', { type: productType, title: productData.title });
    
    const newProduct = {
      ...productData,
      id: `${productType}-${Date.now()}`,
      rating: 0,
      reviews: 0,
      sales: 0,
      revenue: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending', // pending, published, rejected - requires admin approval
      sellerId: productData.sellerId || 'unknown',
      seller: productData.seller || productData.author
    };
    
    // Store in appropriate collection
    if (productType === 'book') {
      const books = await kv.get('books') || [];
      books.push(newProduct);
      await kv.set('books', books);
      console.log(`Book created. Total books: ${books.length}`);
    } else {
      const digitalProducts = await kv.get('digital-products') || [];
      digitalProducts.push(newProduct);
      await kv.set('digital-products', digitalProducts);
      console.log(`${productType} created. Total digital products: ${digitalProducts.length}`);
    }
    
    return c.json(newProduct);
  } catch (error) {
    console.error('Error creating digital product:', error);
    return c.json({ error: 'Failed to create digital product' }, 500);
  }
});

// Admin API endpoints for product approval
app.get("/make-server-b858397b/admin/pending-products", authenticateRequest, async (c) => {
  try {
    // Get all products
    const marketplaceProducts = await kv.get('products') || [];
    const books = await kv.get('books') || [];
    const digitalProducts = await kv.get('digital-products') || [];
    
    // Combine all and filter pending
    const allProducts = [
      ...marketplaceProducts.map((p: any) => ({ ...p, productType: 'marketplace' })),
      ...books.map((p: any) => ({ ...p, productType: p.productType || 'book' })),
      ...digitalProducts.map((p: any) => ({ ...p, productType: p.productType || 'digital' }))
    ];
    
    const pendingProducts = allProducts.filter((p: any) => p.status === 'pending');
    
    console.log(`Admin: Found ${pendingProducts.length} pending products`);
    
    return c.json({ 
      products: pendingProducts,
      total: pendingProducts.length 
    });
  } catch (error) {
    console.error('Error fetching pending products:', error);
    return c.json({ error: 'Failed to fetch pending products' }, 500);
  }
});

app.post("/make-server-b858397b/admin/approve-product/:id", authenticateRequest, async (c) => {
  try {
    const productId = c.req.param('id');
    console.log(`Admin: Approving product ${productId}`);
    
    // Check marketplace products
    let marketplaceProducts = await kv.get('products') || [];
    let found = false;
    
    marketplaceProducts = marketplaceProducts.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'published', approvedAt: new Date().toISOString() };
      }
      return p;
    });
    
    if (found) {
      await kv.set('products', marketplaceProducts);
      return c.json({ message: 'Product approved successfully' });
    }
    
    // Check books
    let books = await kv.get('books') || [];
    books = books.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'published', approvedAt: new Date().toISOString() };
      }
      return p;
    });
    
    if (found) {
      await kv.set('books', books);
      return c.json({ message: 'Product approved successfully' });
    }
    
    // Check digital products
    let digitalProducts = await kv.get('digital-products') || [];
    digitalProducts = digitalProducts.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'published', approvedAt: new Date().toISOString() };
      }
      return p;
    });
    
    if (found) {
      await kv.set('digital-products', digitalProducts);
      return c.json({ message: 'Product approved successfully' });
    }
    
    return c.json({ error: 'Product not found' }, 404);
  } catch (error) {
    console.error('Error approving product:', error);
    return c.json({ error: 'Failed to approve product' }, 500);
  }
});

app.post("/make-server-b858397b/admin/reject-product/:id", authenticateRequest, async (c) => {
  try {
    const productId = c.req.param('id');
    const { reason } = await c.req.json();
    console.log(`Admin: Rejecting product ${productId}, reason: ${reason}`);
    
    let found = false;
    
    // Check marketplace products
    let marketplaceProducts = await kv.get('products') || [];
    marketplaceProducts = marketplaceProducts.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'rejected', rejectedAt: new Date().toISOString(), rejectionReason: reason };
      }
      return p;
    });
    
    if (found) {
      await kv.set('products', marketplaceProducts);
      return c.json({ message: 'Product rejected successfully' });
    }
    
    // Check books
    let books = await kv.get('books') || [];
    books = books.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'rejected', rejectedAt: new Date().toISOString(), rejectionReason: reason };
      }
      return p;
    });
    
    if (found) {
      await kv.set('books', books);
      return c.json({ message: 'Product rejected successfully' });
    }
    
    // Check digital products
    let digitalProducts = await kv.get('digital-products') || [];
    digitalProducts = digitalProducts.map((p: any) => {
      if (p.id === productId) {
        found = true;
        return { ...p, status: 'rejected', rejectedAt: new Date().toISOString(), rejectionReason: reason };
      }
      return p;
    });
    
    if (found) {
      await kv.set('digital-products', digitalProducts);
      return c.json({ message: 'Product rejected successfully' });
    }
    
    return c.json({ error: 'Product not found' }, 404);
  } catch (error) {
    console.error('Error rejecting product:', error);
    return c.json({ error: 'Failed to reject product' }, 500);
  }
});

// Initialize with sample data if not exists
app.post("/make-server-b858397b/init", async (c) => {
  try {
    const existingProducts = await kv.get('products');
    
    if (!existingProducts || existingProducts.length === 0) {
      const sampleProducts = [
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
          stock: 15,
          status: 'published',
          productType: 'marketplace'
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
          stock: 50,
          status: 'published',
          productType: 'marketplace'
        },
        {
          id: 'pending-1',
          name: 'Traditional African Basket',
          price: 45.00,
          rating: 0,
          reviews: 0,
          image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400',
          seller: 'Demo Seller',
          location: 'Nigeria',
          category: 'Art',
          description: 'Handwoven traditional basket made from natural materials.',
          stock: 20,
          status: 'pending',
          productType: 'marketplace',
          sellerId: '1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'pending-2',
          name: 'Organic Shea Butter',
          price: 25.00,
          rating: 0,
          reviews: 0,
          image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400',
          seller: 'Demo Seller',
          location: 'Ghana',
          category: 'Beauty',
          description: 'Pure organic shea butter from West Africa.',
          stock: 100,
          status: 'pending',
          productType: 'marketplace',
          sellerId: '1',
          createdAt: new Date().toISOString()
        }
      ];
      
      await kv.set('products', sampleProducts);
      console.log('✅ Initialized products with 2 published and 2 pending items');
      return c.json({ message: 'Sample data initialized', products: sampleProducts });
    }
    
    // Add some test pending products even if data exists
    const hasPendingProducts = existingProducts.some((p: any) => p.status === 'pending');
    if (!hasPendingProducts) {
      const testPendingProducts = [
        {
          id: `pending-${Date.now()}-1`,
          name: 'Test Pending Product',
          price: 35.00,
          rating: 0,
          reviews: 0,
          image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400',
          seller: 'Demo Seller',
          location: 'Nigeria',
          category: 'Art',
          description: 'This is a test product awaiting admin approval.',
          stock: 10,
          status: 'pending',
          productType: 'marketplace',
          sellerId: '1',
          createdAt: new Date().toISOString()
        }
      ];
      
      const updatedProducts = [...existingProducts, ...testPendingProducts];
      await kv.set('products', updatedProducts);
      console.log('✅ Added test pending products');
    }
    
    // Also add test pending digital products
    const existingBooks = await kv.get('books') || [];
    const hasPendingBooks = existingBooks.some((b: any) => b.status === 'pending');
    if (!hasPendingBooks) {
      const testPendingBook = {
        id: `book-pending-${Date.now()}`,
        title: 'Test Pending Book',
        author: 'Demo Author',
        price: 15.99,
        genre: 'Fiction',
        format: 'eBook',
        description: 'A test book awaiting admin approval.',
        coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400',
        rating: 0,
        reviews: 0,
        sales: 0,
        revenue: 0,
        status: 'pending',
        productType: 'book',
        sellerId: '1',
        sellerName: 'Demo Seller',
        createdAt: new Date().toISOString()
      };
      
      existingBooks.push(testPendingBook);
      await kv.set('books', existingBooks);
      console.log('✅ Added test pending book');
    }
    
    return c.json({ message: 'Data initialized with test pending items', products: existingProducts });
  } catch (error) {
    console.error('Error initializing data:', error);
    return c.json({ error: 'Failed to initialize data' }, 500);
  }
});

// ============================================================
// PAYMENT AND TRANSACTION MANAGEMENT API ENDPOINTS
// ============================================================

// Get all transactions with optional filtering
app.get("/make-server-b858397b/admin/transactions", authenticateRequest, async (c) => {
  try {
    const filters = {
      transactionType: c.req.query('transactionType'),
      paymentStatus: c.req.query('paymentStatus'),
      payoutStatus: c.req.query('payoutStatus'),
      sellerId: c.req.query('sellerId'),
      dateFrom: c.req.query('dateFrom'),
      dateTo: c.req.query('dateTo')
    };
    
    console.log('📊 Admin: Fetching transactions with filters:', filters);
    const transactions = await payments.getAllTransactions(filters);
    
    return c.json({ 
      transactions, 
      total: transactions.length 
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return c.json({ error: 'Failed to fetch transactions' }, 500);
  }
});

// Update transaction status
app.post("/make-server-b858397b/admin/transactions/:id/status", authenticateRequest, async (c) => {
  try {
    const transactionId = c.req.param('id');
    const updates = await c.req.json();
    
    console.log('🔄 Admin: Updating transaction status:', transactionId, updates);
    const updatedTransaction = await payments.updateTransactionStatus(transactionId, updates);
    
    return c.json(updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return c.json({ 
      error: 'Failed to update transaction',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get seller payouts (aggregated by seller)
app.get("/make-server-b858397b/admin/seller-payouts", authenticateRequest, async (c) => {
  try {
    const filters = {
      status: c.req.query('status'), // 'due', 'overdue', 'upcoming'
      frequency: c.req.query('frequency') // 'weekly', 'bi-weekly', 'monthly'
    };
    
    console.log('💰 Admin: Fetching seller payouts with filters:', filters);
    const payouts = await payments.getSellerPayouts(filters);
    
    return c.json({ 
      payouts,
      total: payouts.length 
    });
  } catch (error) {
    console.error('Error fetching seller payouts:', error);
    return c.json({ error: 'Failed to fetch seller payouts' }, 500);
  }
});

// Process payout for a specific seller
app.post("/make-server-b858397b/admin/payout/:sellerId/process", authenticateRequest, async (c) => {
  try {
    const sellerId = c.req.param('sellerId');
    
    console.log('💸 Admin: Processing payout for seller:', sellerId);
    const result = await payments.processPayout(sellerId);
    
    return c.json(result);
  } catch (error) {
    console.error('Error processing payout:', error);
    return c.json({ 
      success: false,
      error: 'Failed to process payout',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get payout history
app.get("/make-server-b858397b/admin/payout-history", authenticateRequest, async (c) => {
  try {
    const filters = {
      sellerId: c.req.query('sellerId'),
      dateFrom: c.req.query('dateFrom'),
      dateTo: c.req.query('dateTo')
    };
    
    console.log('📜 Admin: Fetching payout history with filters:', filters);
    const history = await payments.getPayoutHistory(filters);
    
    return c.json({ 
      history,
      total: history.length 
    });
  } catch (error) {
    console.error('Error fetching payout history:', error);
    return c.json({ error: 'Failed to fetch payout history' }, 500);
  }
});

// Get transaction statistics
app.get("/make-server-b858397b/admin/transaction-stats", authenticateRequest, async (c) => {
  try {
    console.log('📈 Admin: Fetching transaction statistics');
    const stats = await payments.getTransactionStats();
    
    return c.json(stats);
  } catch (error) {
    console.error('Error fetching transaction stats:', error);
    return c.json({ error: 'Failed to fetch transaction stats' }, 500);
  }
});

Deno.serve(app.fetch);