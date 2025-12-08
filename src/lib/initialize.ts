// Backend initialization utilities
import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-b858397b`;

export const initializeBackend = async (): Promise<void> => {
  try {
    console.log('🚀 Initializing TradePassport backend...');
    
    // Test health check first
    const healthResponse = await fetch(`${API_BASE_URL}/health`, {
      headers: { 'Authorization': `Bearer ${publicAnonKey}` }
    });
    
    if (!healthResponse.ok) {
      throw new Error('Backend health check failed');
    }
    
    console.log('✅ Backend connection successful');
    
    // Initialize sample data
    const initResponse = await fetch(`${API_BASE_URL}/init`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await initResponse.json();
    
    if (!initResponse.ok) {
      throw new Error(result.error || 'Failed to initialize data');
    }
    
    console.log('✅ Backend initialized successfully:', result.message);
    console.log(`📦 Products available: ${result.products?.length || 0}`);
    
    return result;
  } catch (error) {
    console.error('❌ Backend initialization failed:', error);
    throw error;
  }
};

export const testBackendConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: { 'Authorization': `Bearer ${publicAnonKey}` }
    });
    
    return response.ok;
  } catch (error) {
    console.error('Backend connection test failed:', error);
    return false;
  }
};