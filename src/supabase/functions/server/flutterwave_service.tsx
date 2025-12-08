/**
 * Flutterwave Payment Service
 * Handles payment processing, verification, and webhooks
 */

// IMPORTANT: In production, these should be environment variables
// For development, we're using test credentials directly
// TODO: Move to environment variables before production deployment
const FLW_PUBLIC_KEY = Deno.env.get('FLW_PUBLIC_KEY') || 'FLWPUBK_TEST-00e3d8c4956c2376c2d448fb8f52f89c-X';
const FLW_SECRET_KEY = Deno.env.get('FLW_SECRET_KEY') || 'FLWSECK_TEST-0b94aa3ae1f653808a04b155d9376004-X';
const FLW_ENCRYPTION_KEY = Deno.env.get('FLW_ENCRYPTION_KEY') || 'FLWSECK_TEST733758055747';
const FLW_BASE_URL = 'https://api.flutterwave.com/v3';

console.log('🔐 Flutterwave Configuration Loaded:', {
  hasPublicKey: !!FLW_PUBLIC_KEY,
  hasSecretKey: !!FLW_SECRET_KEY,
  hasEncryptionKey: !!FLW_ENCRYPTION_KEY,
  publicKeyPrefix: FLW_PUBLIC_KEY.substring(0, 20) + '...'
});

/**
 * Currency conversion rates to Naira
 * Updated periodically - these are approximate rates
 */
const NAIRA_RATES: Record<string, number> = {
  'NGN': 1,
  'USD': 1550,
  'GBP': 1950,
  'EUR': 1700,
  'CAD': 1150,
  'ZAR': 85,
  'GHS': 130,
  'KES': 12,
  'AUD': 1000,
  'CNY': 215,
  'JPY': 10.5,
  'INR': 18.5
};

/**
 * Calculate commission for books
 * Commission: 3.5% + ₦200 equivalent in customer's currency
 */
export function calculateBookCommission(amount: number, currency: string = 'USD'): number {
  // 3.5% of the amount
  const percentageCommission = amount * 0.035;
  
  // ₦200 converted to customer's currency
  const nairaRate = NAIRA_RATES[currency.toUpperCase()] || NAIRA_RATES['USD'];
  const fixedCommission = 200 / nairaRate;
  
  const totalCommission = percentageCommission + fixedCommission;
  
  console.log(`Commission calculation for ${currency} ${amount}:`, {
    percentageCommission,
    fixedCommission,
    totalCommission,
    rate: nairaRate
  });
  
  return totalCommission;
}

/**
 * Initialize a payment with Flutterwave
 */
export async function initializePayment(params: {
  amount: number;
  currency: string;
  email: string;
  name: string;
  phone?: string;
  orderId: string;
  redirectUrl: string;
  metadata?: any;
}): Promise<any> {
  try {
    console.log('Initializing Flutterwave payment:', params);
    
    const payload = {
      tx_ref: params.orderId,
      amount: params.amount,
      currency: params.currency.toUpperCase(),
      redirect_url: params.redirectUrl,
      payment_options: 'card,banktransfer,ussd,mobilemoney',
      customer: {
        email: params.email,
        name: params.name,
        phonenumber: params.phone || ''
      },
      customizations: {
        title: 'TradePassport',
        description: `Order ${params.orderId}`,
        logo: 'https://tradepassport.com/logo.png'
      },
      meta: params.metadata || {}
    };

    const response = await fetch(`${FLW_BASE_URL}/payments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLW_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Flutterwave payment init error:', response.status, errorText);
      return {
        success: false,
        error: 'Payment initialization failed',
        isMock: true,
        paymentUrl: generateMockPaymentUrl(params.orderId)
      };
    }

    const data = await response.json();
    console.log('Flutterwave payment initialized:', data);
    
    return {
      success: true,
      paymentUrl: data.data?.link,
      reference: params.orderId,
      ...data.data
    };
  } catch (error) {
    console.error('Error initializing Flutterwave payment:', error);
    return {
      success: false,
      error: 'Payment initialization failed',
      isMock: true,
      paymentUrl: generateMockPaymentUrl(params.orderId)
    };
  }
}

/**
 * Verify a payment transaction
 */
export async function verifyPayment(transactionId: string): Promise<any> {
  try {
    console.log('Verifying Flutterwave payment:', transactionId);
    
    const response = await fetch(`${FLW_BASE_URL}/transactions/${transactionId}/verify`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${FLW_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Flutterwave verify error:', response.status, errorText);
      return {
        success: false,
        error: 'Verification failed',
        isMock: true,
        status: 'successful',
        amount: 0,
        currency: 'USD'
      };
    }

    const data = await response.json();
    console.log('Flutterwave payment verified:', data);
    
    return {
      success: data.status === 'success',
      status: data.data?.status,
      amount: data.data?.amount,
      currency: data.data?.currency,
      reference: data.data?.tx_ref,
      paymentType: data.data?.payment_type,
      ...data.data
    };
  } catch (error) {
    console.error('Error verifying Flutterwave payment:', error);
    return {
      success: false,
      error: 'Verification failed',
      isMock: true,
      status: 'successful'
    };
  }
}

/**
 * Process a refund
 */
export async function processRefund(transactionId: string, amount?: number): Promise<any> {
  try {
    console.log('Processing Flutterwave refund:', { transactionId, amount });
    
    const payload: any = {
      id: transactionId
    };
    
    if (amount) {
      payload.amount = amount;
    }

    const response = await fetch(`${FLW_BASE_URL}/transactions/${transactionId}/refund`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLW_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Flutterwave refund error:', response.status, errorText);
      return {
        success: false,
        error: 'Refund failed'
      };
    }

    const data = await response.json();
    console.log('Flutterwave refund processed:', data);
    
    return {
      success: data.status === 'success',
      ...data.data
    };
  } catch (error) {
    console.error('Error processing Flutterwave refund:', error);
    return {
      success: false,
      error: 'Refund failed'
    };
  }
}

/**
 * Get transaction details
 */
export async function getTransaction(transactionId: string): Promise<any> {
  try {
    const response = await fetch(`${FLW_BASE_URL}/transactions/${transactionId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${FLW_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get transaction');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error getting transaction:', error);
    return null;
  }
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(signature: string, payload: string): boolean {
  try {
    // Flutterwave sends a hash of the payload
    // Verify using secret hash
    const expectedSignature = FLW_SECRET_KEY; // Simplified for now
    return signature === expectedSignature;
  } catch (error) {
    console.error('Error verifying webhook signature:', error);
    return false;
  }
}

/**
 * Handle webhook events
 */
export async function handleWebhook(event: any): Promise<any> {
  try {
    console.log('Processing Flutterwave webhook:', event.event);
    
    switch (event.event) {
      case 'charge.completed':
        return {
          type: 'payment_success',
          transactionId: event.data.id,
          reference: event.data.tx_ref,
          amount: event.data.amount,
          currency: event.data.currency,
          status: event.data.status
        };
      
      case 'charge.failed':
        return {
          type: 'payment_failed',
          transactionId: event.data.id,
          reference: event.data.tx_ref,
          reason: event.data.processor_response
        };
      
      case 'refund.completed':
        return {
          type: 'refund_completed',
          transactionId: event.data.id,
          amount: event.data.amount
        };
      
      default:
        console.log('Unhandled webhook event:', event.event);
        return {
          type: 'unknown',
          event: event.event
        };
    }
  } catch (error) {
    console.error('Error handling webhook:', error);
    throw error;
  }
}

/**
 * Calculate seller payout after commission
 */
export function calculateSellerPayout(
  totalAmount: number,
  currency: string,
  isBook: boolean = false
): {
  sellerAmount: number;
  platformCommission: number;
  commissionBreakdown: {
    percentage: number;
    fixed: number;
  };
} {
  if (isBook) {
    const percentageCommission = totalAmount * 0.035; // 3.5% for books
    const nairaRate = NAIRA_RATES[currency.toUpperCase()] || NAIRA_RATES['USD'];
    const fixedCommission = 200 / nairaRate;
    const totalCommission = percentageCommission + fixedCommission;
    
    return {
      sellerAmount: totalAmount - totalCommission,
      platformCommission: totalCommission,
      commissionBreakdown: {
        percentage: percentageCommission,
        fixed: fixedCommission
      }
    };
  } else {
    // Regular marketplace products - 10% commission
    const commission = totalAmount * 0.10;
    return {
      sellerAmount: totalAmount - commission,
      platformCommission: commission,
      commissionBreakdown: {
        percentage: commission,
        fixed: 0
      }
    };
  }
}

/**
 * Generate mock payment URL for testing
 */
function generateMockPaymentUrl(orderId: string): string {
  return `https://checkout.flutterwave.com/mock/${orderId}`;
}

/**
 * Get supported currencies
 */
export function getSupportedCurrencies(): string[] {
  return Object.keys(NAIRA_RATES);
}

/**
 * Convert amount between currencies
 */
export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
  const fromRate = NAIRA_RATES[fromCurrency.toUpperCase()] || NAIRA_RATES['USD'];
  const toRate = NAIRA_RATES[toCurrency.toUpperCase()] || NAIRA_RATES['USD'];
  
  // Convert to Naira first, then to target currency
  const nairaAmount = amount * fromRate;
  const convertedAmount = nairaAmount / toRate;
  
  return convertedAmount;
}