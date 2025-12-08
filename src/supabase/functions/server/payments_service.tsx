// Payment and Transaction Management Service for TradePassport
// This handles all seller payment processing, transaction tracking, and commission calculations

import * as kv from "./kv_store.tsx";

// Commission rates
export const MARKETPLACE_COMMISSION_RATE = 0.10; // 10% for marketplace
export const DIGITAL_COMMISSION_RATE = 0.035; // 3.5% for digital products
export const DIGITAL_FIXED_FEE = 200; // ₦200 fixed fee for digital products

// Payment hold policies
export const MARKETPLACE_ONLINE_HOLD_DAYS = 14; // 14 days for online marketplace
export const MARKETPLACE_POD_HOLD_DAYS = 3; // 3 days after delivery confirmation for POD
export const DIGITAL_PRODUCTS_HOLD_DAYS = 7; // 7 days for digital products

// Calculate commission for a transaction
export function calculateCommission(amount: number, transactionType: 'marketplace' | 'digital_product'): {
  grossAmount: number;
  commission: number;
  sellerAmount: number;
  commissionRate: number;
} {
  if (transactionType === 'marketplace') {
    const commission = amount * MARKETPLACE_COMMISSION_RATE;
    return {
      grossAmount: amount,
      commission,
      sellerAmount: amount - commission,
      commissionRate: MARKETPLACE_COMMISSION_RATE
    };
  } else {
    // Digital products: 3.5% + ₦200
    const percentageCommission = amount * DIGITAL_COMMISSION_RATE;
    const commission = percentageCommission + DIGITAL_FIXED_FEE;
    return {
      grossAmount: amount,
      commission,
      sellerAmount: amount - commission,
      commissionRate: DIGITAL_COMMISSION_RATE
    };
  }
}

// Calculate payout release date based on payment type
export function calculatePayoutReleaseDate(
  transactionType: 'marketplace' | 'digital_product',
  paymentMethod: string,
  completedAt: Date,
  deliveredAt?: Date
): Date {
  const releaseDate = new Date(completedAt);
  
  if (transactionType === 'marketplace') {
    if (paymentMethod === 'pay_on_delivery') {
      // POD: 3 days after delivery confirmation
      const deliveryDate = deliveredAt || completedAt;
      releaseDate.setTime(new Date(deliveryDate).getTime());
      releaseDate.setDate(releaseDate.getDate() + MARKETPLACE_POD_HOLD_DAYS);
    } else {
      // Online payment: 14 days after payment
      releaseDate.setDate(releaseDate.getDate() + MARKETPLACE_ONLINE_HOLD_DAYS);
    }
  } else {
    // Digital products: 7 days after purchase
    releaseDate.setDate(releaseDate.getDate() + DIGITAL_PRODUCTS_HOLD_DAYS);
  }
  
  return releaseDate;
}

// Get all transactions with filtering
export async function getAllTransactions(filters?: {
  transactionType?: string;
  paymentStatus?: string;
  payoutStatus?: string;
  sellerId?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<any[]> {
  try {
    let transactions = await kv.get('transactions') || [];
    
    // Apply filters
    if (filters) {
      if (filters.transactionType && filters.transactionType !== 'all') {
        transactions = transactions.filter((t: any) => t.transaction_type === filters.transactionType);
      }
      
      if (filters.paymentStatus && filters.paymentStatus !== 'all') {
        transactions = transactions.filter((t: any) => t.payment_status === filters.paymentStatus);
      }
      
      if (filters.payoutStatus && filters.payoutStatus !== 'all') {
        transactions = transactions.filter((t: any) => t.payout_status === filters.payoutStatus);
      }
      
      if (filters.sellerId) {
        transactions = transactions.filter((t: any) => t.seller_id === filters.sellerId);
      }
      
      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        transactions = transactions.filter((t: any) => new Date(t.created_at) >= fromDate);
      }
      
      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        transactions = transactions.filter((t: any) => new Date(t.created_at) <= toDate);
      }
    }
    
    return transactions;
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
}

// Create a new transaction
export async function createTransaction(data: {
  order_id: string;
  product_name: string;
  seller_id: string;
  seller_name: string;
  buyer_id: string;
  buyer_name: string;
  transaction_type: 'marketplace' | 'digital_product';
  payment_method: string;
  gross_amount: number;
  delivery_status?: string;
}): Promise<any> {
  const transactions = await kv.get('transactions') || [];
  
  // Calculate commission
  const commissionData = calculateCommission(data.gross_amount, data.transaction_type);
  
  // Determine payment hold until date
  const paymentCompletedAt = new Date();
  const payoutReleaseDate = calculatePayoutReleaseDate(
    data.transaction_type,
    data.payment_method,
    paymentCompletedAt
  );
  
  const newTransaction = {
    id: `TXN-${Date.now()}`,
    ...data,
    payment_status: data.payment_method === 'pay_on_delivery' ? 'pending' : 'completed',
    platform_commission: commissionData.commission,
    seller_amount: commissionData.sellerAmount,
    payout_status: 'pending',
    payout_release_date: payoutReleaseDate.toISOString(),
    has_issue: false,
    payment_completed_at: data.payment_method !== 'pay_on_delivery' ? paymentCompletedAt.toISOString() : null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  transactions.push(newTransaction);
  await kv.set('transactions', transactions);
  
  return newTransaction;
}

// Update transaction status
export async function updateTransactionStatus(
  transactionId: string,
  updates: {
    payment_status?: string;
    payout_status?: string;
    delivery_status?: string;
    has_issue?: boolean;
    issue_type?: string;
  }
): Promise<any> {
  const transactions = await kv.get('transactions') || [];
  const index = transactions.findIndex((t: any) => t.id === transactionId);
  
  if (index === -1) {
    throw new Error('Transaction not found');
  }
  
  transactions[index] = {
    ...transactions[index],
    ...updates,
    updated_at: new Date().toISOString()
  };
  
  // If payment is completed and it was POD, recalculate payout date
  if (updates.payment_status === 'completed' && transactions[index].payment_method === 'pay_on_delivery') {
    const paymentCompletedAt = new Date();
    const payoutReleaseDate = calculatePayoutReleaseDate(
      transactions[index].transaction_type,
      transactions[index].payment_method,
      paymentCompletedAt,
      updates.delivery_status === 'delivered' ? new Date() : undefined
    );
    
    transactions[index].payment_completed_at = paymentCompletedAt.toISOString();
    transactions[index].payout_release_date = payoutReleaseDate.toISOString();
  }
  
  await kv.set('transactions', transactions);
  return transactions[index];
}

// Get seller payouts (aggregated by seller)
export async function getSellerPayouts(filters?: {
  status?: string; // 'due', 'overdue', 'upcoming'
  frequency?: string; // 'weekly', 'bi-weekly', 'monthly'
}): Promise<any[]> {
  try {
    const transactions = await kv.get('transactions') || [];
    const sellers = await kv.get('sellers') || [];
    const users = await kv.get('users') || [];
    
    // Group transactions by seller
    const sellerTransactionsMap = new Map();
    
    transactions.forEach((t: any) => {
      if (t.payment_status === 'completed' && t.payout_status !== 'paid') {
        if (!sellerTransactionsMap.has(t.seller_id)) {
          sellerTransactionsMap.set(t.seller_id, []);
        }
        sellerTransactionsMap.get(t.seller_id).push(t);
      }
    });
    
    // Build payout summaries
    const payouts: any[] = [];
    
    for (const [sellerId, sellerTransactions] of sellerTransactionsMap) {
      const seller = sellers.find((s: any) => s.id === sellerId) || 
                    users.find((u: any) => u.id === sellerId);
      
      if (!seller) continue;
      
      const totalPending = sellerTransactions.reduce((sum: number, t: any) => sum + t.seller_amount, 0);
      const payoutFrequency = seller.payout_frequency || 'weekly';
      
      // Calculate next payout date based on frequency
      const now = new Date();
      const nextPayoutDate = calculateNextPayoutDate(payoutFrequency, seller.last_payout_date);
      const daysUntilDue = Math.ceil((nextPayoutDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const isDue = daysUntilDue <= 0;
      
      const payout = {
        id: `PAYOUT-${sellerId}`,
        seller_id: sellerId,
        seller_name: seller.business_name || seller.firstName + ' ' + seller.lastName || 'Unknown Seller',
        payout_frequency: payoutFrequency,
        total_pending: totalPending,
        total_transactions: sellerTransactions.length,
        next_payout_date: nextPayoutDate.toISOString(),
        is_due: isDue,
        days_until_due: daysUntilDue,
        bank_name: seller.bank_name || 'Not Configured',
        account_number: seller.account_number || 'Not Configured',
        account_name: seller.account_name || seller.business_name || 'Not Configured',
        verification_status: seller.verification_status || 'unverified',
        last_payout_date: seller.last_payout_date,
        last_payout_amount: seller.last_payout_amount
      };
      
      payouts.push(payout);
    }
    
    // Apply filters
    let filteredPayouts = payouts;
    
    if (filters?.status) {
      if (filters.status === 'due') {
        filteredPayouts = filteredPayouts.filter(p => p.is_due || p.days_until_due <= 0);
      } else if (filters.status === 'overdue') {
        filteredPayouts = filteredPayouts.filter(p => p.days_until_due < 0);
      } else if (filters.status === 'upcoming') {
        filteredPayouts = filteredPayouts.filter(p => p.days_until_due > 0 && p.days_until_due <= 7);
      }
    }
    
    if (filters?.frequency && filters.frequency !== 'all') {
      filteredPayouts = filteredPayouts.filter(p => p.payout_frequency === filters.frequency);
    }
    
    return filteredPayouts;
  } catch (error) {
    console.error('Error getting seller payouts:', error);
    return [];
  }
}

// Calculate next payout date based on frequency
function calculateNextPayoutDate(frequency: string, lastPayoutDate?: string): Date {
  const now = new Date();
  let nextDate: Date;
  
  if (lastPayoutDate) {
    nextDate = new Date(lastPayoutDate);
  } else {
    // If no last payout, use start of current week/month
    nextDate = new Date(now);
    nextDate.setHours(0, 0, 0, 0);
  }
  
  switch (frequency) {
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'bi-weekly':
      nextDate.setDate(nextDate.getDate() + 14);
      break;
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    default:
      nextDate.setDate(nextDate.getDate() + 7); // Default to weekly
  }
  
  return nextDate;
}

// Process payout for a seller
export async function processPayout(sellerId: string): Promise<{
  success: boolean;
  payout_reference: string;
  amount: number;
  transaction_count: number;
}> {
  try {
    const transactions = await kv.get('transactions') || [];
    const sellers = await kv.get('sellers') || [];
    const users = await kv.get('users') || [];
    
    // Get seller's pending transactions
    const pendingTransactions = transactions.filter((t: any) => 
      t.seller_id === sellerId && 
      t.payment_status === 'completed' && 
      t.payout_status !== 'paid'
    );
    
    if (pendingTransactions.length === 0) {
      throw new Error('No pending transactions for this seller');
    }
    
    const totalAmount = pendingTransactions.reduce((sum: number, t: any) => sum + t.seller_amount, 0);
    const payoutReference = `PAY-${Date.now()}`;
    
    // Update all transactions to paid status
    const updatedTransactions = transactions.map((t: any) => {
      if (pendingTransactions.some((pt: any) => pt.id === t.id)) {
        return {
          ...t,
          payout_status: 'paid',
          payout_reference: payoutReference,
          payout_processed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      }
      return t;
    });
    
    await kv.set('transactions', updatedTransactions);
    
    // Update seller's last payout info
    const sellerIndex = sellers.findIndex((s: any) => s.id === sellerId);
    if (sellerIndex >= 0) {
      sellers[sellerIndex] = {
        ...sellers[sellerIndex],
        last_payout_date: new Date().toISOString(),
        last_payout_amount: totalAmount,
        updated_at: new Date().toISOString()
      };
      await kv.set('sellers', sellers);
    }
    
    // Create payout history record
    const payoutHistory = await kv.get('payout_history') || [];
    payoutHistory.push({
      id: payoutReference,
      seller_id: sellerId,
      seller_name: sellers[sellerIndex]?.business_name || 'Unknown',
      payout_date: new Date().toISOString(),
      amount: totalAmount,
      status: 'completed',
      reference: payoutReference,
      transaction_count: pendingTransactions.length,
      transaction_ids: pendingTransactions.map((t: any) => t.id)
    });
    await kv.set('payout_history', payoutHistory);
    
    return {
      success: true,
      payout_reference: payoutReference,
      amount: totalAmount,
      transaction_count: pendingTransactions.length
    };
  } catch (error) {
    console.error('Error processing payout:', error);
    throw error;
  }
}

// Get payout history
export async function getPayoutHistory(filters?: {
  sellerId?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<any[]> {
  try {
    let history = await kv.get('payout_history') || [];
    
    if (filters) {
      if (filters.sellerId) {
        history = history.filter((h: any) => h.seller_id === filters.sellerId);
      }
      
      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        history = history.filter((h: any) => new Date(h.payout_date) >= fromDate);
      }
      
      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        history = history.filter((h: any) => new Date(h.payout_date) <= toDate);
      }
    }
    
    return history.sort((a: any, b: any) => 
      new Date(b.payout_date).getTime() - new Date(a.payout_date).getTime()
    );
  } catch (error) {
    console.error('Error getting payout history:', error);
    return [];
  }
}

// Get transaction statistics
export async function getTransactionStats(): Promise<{
  total_transactions: number;
  total_revenue: number;
  pending_payouts: number;
  issues_count: number;
  marketplace_online: number;
  marketplace_pod: number;
  digital_products: number;
}> {
  try {
    const transactions = await kv.get('transactions') || [];
    
    return {
      total_transactions: transactions.length,
      total_revenue: transactions
        .filter((t: any) => t.payment_status === 'completed')
        .reduce((sum: number, t: any) => sum + t.platform_commission, 0),
      pending_payouts: transactions
        .filter((t: any) => ['pending', 'scheduled'].includes(t.payout_status))
        .reduce((sum: number, t: any) => sum + t.seller_amount, 0),
      issues_count: transactions.filter((t: any) => t.has_issue).length,
      marketplace_online: transactions.filter((t: any) => 
        t.transaction_type === 'marketplace' && 
        ['online', 'card', 'bank_transfer', 'flutterwave'].includes(t.payment_method)
      ).length,
      marketplace_pod: transactions.filter((t: any) => 
        t.transaction_type === 'marketplace' && 
        t.payment_method === 'pay_on_delivery'
      ).length,
      digital_products: transactions.filter((t: any) => 
        t.transaction_type === 'digital_product'
      ).length
    };
  } catch (error) {
    console.error('Error getting transaction stats:', error);
    return {
      total_transactions: 0,
      total_revenue: 0,
      pending_payouts: 0,
      issues_count: 0,
      marketplace_online: 0,
      marketplace_pod: 0,
      digital_products: 0
    };
  }
}
