import React, { useState, useEffect } from 'react';
import { AuthProvider } from './lib/AuthContext';
import { CartProvider } from './lib/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Homepage } from './components/Homepage';
import { ProductListing } from './components/ProductListing';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { Login } from './components/Login';
import { SellerDashboard } from './components/SellerDashboard';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { AdminPanel } from './components/AdminPanel';
import { LogoShowcase } from './components/LogoShowcase';
import { SimpleLogoShowcase } from './components/SimpleLogoShowcase';
import { SellerOnboarding } from './components/SellerOnboarding';
import { TermsOfService } from './components/pages/TermsOfService';
import { HowItWorks } from './components/pages/HowItWorks';
import { SellerGuidelines } from './components/pages/SellerGuidelines';
import { Returns } from './components/pages/Returns';
import { PrivacyPolicy } from './components/pages/PrivacyPolicy';
import { HelpCenter } from './components/pages/HelpCenter';
import { CookiePolicy } from './components/pages/CookiePolicy';
import { Checkout } from './components/Checkout';
import { NewCheckout } from './components/NewCheckout';
import { OrderConfirmation } from './components/OrderConfirmation';
import { OrdersPage } from './components/OrdersPage';
import { AccountPage } from './components/AccountPage';
import { EditProfilePage } from './components/EditProfilePage';
import { ShippingAddressesPage } from './components/ShippingAddressesPage';
import { PaymentMethodsPage } from './components/PaymentMethodsPage';
import { NotificationsPage } from './components/NotificationsPage';
import { AccountSettingsPage } from './components/AccountSettingsPage';
import { NavigationTabs } from './components/NavigationTabs';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DigitalProductsMarketplace } from './components/DigitalProductsMarketplace';
import { PublishDigitalProduct } from './components/PublishDigitalProduct';
import { DigitalProductDetail } from './components/DigitalProductDetail';
import { ManageCourseChapters } from './components/ManageCourseChapters';
import { UnifiedDashboard } from './components/UnifiedDashboard';
import { DiagnosticPanel } from './components/DiagnosticPanel';
import { SimpleOrderTest } from './components/SimpleOrderTest';
import { PaymentShippingTest } from './components/PaymentShippingTest';
import { QuickFixPanel } from './components/QuickFixPanel';
import { DatabaseDiagnostic } from './components/DatabaseDiagnostic';
import { AdminUserSetup } from './components/AdminUserSetup';
import { AdminSetupGuide } from './components/AdminSetupGuide';
import { UserCleanupTool } from './components/UserCleanupTool';
import { LoginDiagnostic } from './components/LoginDiagnostic';
import { AdminDiagnostic } from './components/AdminDiagnostic';
import { SignupLoginFixer } from './components/SignupLoginFixer';
import { AutoUserFixer } from './components/AutoUserFixer';
import { EmergencyLoginFix } from './components/EmergencyLoginFix';
import { SignupDiagnostic } from './components/SignupDiagnostic';
import { SignupFixGuide } from './components/SignupFixGuide';
import { FKViolationsFixGuide } from './components/FKViolationsFixGuide';
import { FreshStartPanel } from './components/FreshStartPanel';
import { MigrationGuide } from './components/MigrationGuide';
import { SignupDebugger } from './components/SignupDebugger';
import { PublisherDiagnostic } from './components/PublisherDiagnostic';
import { Toaster } from './components/ui/sonner';
import { initializeBackend } from './lib/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentProductId, setCurrentProductId] = useState<string | undefined>();
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    // Initialize backend on app startup
    const initApp = async () => {
      try {
        await initializeBackend();
        // Small delay to ensure everything is set up
        setTimeout(() => setAppLoading(false), 1000);
      } catch (error) {
        console.error('App initialization failed:', error);
        setAppLoading(false);
      }
    };
    
    initApp();
  }, []);

  // Read URL parameters on mount and when URL changes
  useEffect(() => {
    const readUrlParams = () => {
      const params = new URLSearchParams(window.location.search);
      const page = params.get('page');
      const productId = params.get('productId') || params.get('orderId');
      
      if (page) {
        setCurrentPage(page);
        if (productId) {
          setCurrentProductId(productId);
        }
      }
    };

    // Read URL params on mount
    readUrlParams();

    // Listen for browser navigation (back/forward buttons)
    const handlePopState = () => {
      readUrlParams();
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handlePageChange = (page: string, productId?: string) => {
    setCurrentPage(page);
    if (productId) {
      setCurrentProductId(productId);
    }
    
    // Update URL to reflect the current page
    const params = new URLSearchParams();
    params.set('page', page);
    if (productId) {
      params.set('productId', productId);
    }
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({ page, productId }, '', newUrl);
    
    // Scroll to top when changing pages
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Homepage onPageChange={handlePageChange} />;
      case 'products':
        return <ProductListing onPageChange={handlePageChange} />;
      case 'product-detail':
        return <ProductDetail productId={currentProductId} onPageChange={handlePageChange} />;
      case 'cart':
        return <Cart onPageChange={handlePageChange} />;
      case 'login':
        return <Login onPageChange={handlePageChange} />;
      case 'dashboard':
        return <UnifiedDashboard onPageChange={handlePageChange} />;
      case 'admin':
        return (
          <ErrorBoundary>
            <AdminPanel onPageChange={handlePageChange} />
          </ErrorBoundary>
        );
      case 'logo':
        return <LogoShowcase />;
      case 'simple-logo':
        return <SimpleLogoShowcase />;
      case 'sell':
        return <SellerOnboarding onPageChange={handlePageChange} />;
      case 'terms':
        return <TermsOfService onPageChange={handlePageChange} />;
      case 'how-it-works':
        return <HowItWorks onPageChange={handlePageChange} />;
      case 'seller-guidelines':
        return <SellerGuidelines onPageChange={handlePageChange} />;
      case 'returns':
        return <Returns onPageChange={handlePageChange} />;
      case 'shipping':
        return <Returns onPageChange={handlePageChange} />; // Reuse Returns component
      case 'privacy':
        return <PrivacyPolicy onPageChange={handlePageChange} />;
      case 'cookies':
        return <CookiePolicy onPageChange={handlePageChange} />;
      case 'help':
        return <HelpCenter onPageChange={handlePageChange} />;
      case 'checkout':
        return <NewCheckout onPageChange={handlePageChange} />;
      case 'order-confirmation':
        return <OrderConfirmation onPageChange={handlePageChange} orderId={currentProductId} />;
      case 'orders':
        return <OrdersPage onPageChange={handlePageChange} />;
      case 'account':
        return <AccountPage onPageChange={handlePageChange} />;
      case 'edit-profile':
        return <EditProfilePage onPageChange={handlePageChange} />;
      case 'shipping-addresses':
        return <ShippingAddressesPage onPageChange={handlePageChange} />;
      case 'payment-methods':
        return <PaymentMethodsPage onPageChange={handlePageChange} />;
      case 'notifications':
        return <NotificationsPage onPageChange={handlePageChange} />;
      case 'account-settings':
        return <AccountSettingsPage onPageChange={handlePageChange} />;
      case 'digital-products':
        return <DigitalProductsMarketplace onPageChange={handlePageChange} />;
      case 'digital-product-detail':
        return currentProductId ? <DigitalProductDetail productId={currentProductId} onPageChange={handlePageChange} /> : <DigitalProductsMarketplace onPageChange={handlePageChange} />;
      case 'publish-digital-product':
        return <PublishDigitalProduct onPageChange={handlePageChange} />;
      case 'about':
        return <About onPageChange={handlePageChange} />;
      case 'contact':
        return <Contact onPageChange={handlePageChange} />;
      case 'diagnostics':
        return <DiagnosticPanel />;
      case 'test-order':
        return <SimpleOrderTest />;
      case 'test-apis':
        return <PaymentShippingTest />;
      case 'quick-fix':
        return <QuickFixPanel />;
      case 'db-diagnostic':
        return <DatabaseDiagnostic />;
      case 'admin-setup':
        return <AdminUserSetup />;
      case 'admin-setup-guide':
        return <AdminSetupGuide />;
      case 'user-cleanup':
        return <UserCleanupTool />;
      case 'login-diagnostic':
        return <LoginDiagnostic />;
      case 'admin-diagnostic':
        return <AdminDiagnostic onPageChange={handlePageChange} />;
      case 'signup-fixer':
        return <SignupLoginFixer onPageChange={handlePageChange} />;
      case 'emergency-fix':
        return <EmergencyLoginFix />;
      case 'signup-diagnostic':
        return <SignupDiagnostic />;
      case 'signup-fix':
        return <SignupFixGuide onPageChange={handlePageChange} />;
      case 'fk-violations-fix':
        return <FKViolationsFixGuide onPageChange={handlePageChange} />;
      case 'fresh-start':
        return <FreshStartPanel onPageChange={handlePageChange} />;
      case 'migration-guide':
        return <MigrationGuide onPageChange={handlePageChange} />;
      case 'signup-debugger':
        return <SignupDebugger />;
      case 'publisher-diagnostic':
        return <PublisherDiagnostic />;
      default:
        return <Homepage onPageChange={handlePageChange} />;
    }
  };

  const showHeaderFooter = !['login', 'dashboard', 'admin', 'logo', 'simple-logo', 'sell', 'terms', 'how-it-works', 'seller-guidelines', 'returns', 'shipping', 'privacy', 'cookies', 'help', 'checkout', 'order-confirmation', 'digital-products', 'digital-product-detail', 'publish-digital-product', 'diagnostics', 'test-order', 'quick-fix', 'db-diagnostic', 'admin-setup', 'admin-setup-guide', 'user-cleanup', 'login-diagnostic', 'admin-diagnostic', 'signup-fixer', 'emergency-fix', 'signup-diagnostic', 'signup-fix', 'fk-violations-fix', 'fresh-start', 'migration-guide', 'signup-debugger', 'publisher-diagnostic'].includes(currentPage);
  const showNavigationTabs = ['home', 'products', 'cart', 'orders', 'account', 'product-detail', 'digital-products', 'digital-product-detail'].includes(currentPage);

  // Show loading screen while app initializes
  if (appLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3f0]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
          <p className="text-[#2d5016] font-medium">Initializing TradePassport...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          {/* Auto-fix missing user records */}
          <AutoUserFixer />
          
          <div className="min-h-screen flex flex-col">
            {showHeaderFooter && (
              <Header 
                currentPage={currentPage} 
                onPageChange={handlePageChange}
              />
            )}
            
            <main className="flex-1">
              {renderPage()}
            </main>
            
            {showHeaderFooter && <Footer onPageChange={handlePageChange} />}
            
            {/* Mobile Navigation Tabs */}
            {showNavigationTabs && (
              <NavigationTabs 
                currentPage={currentPage} 
                onPageChange={handlePageChange} 
              />
            )}
            
            {/* Toast notifications */}
            <Toaster position="top-right" />
          </div>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}