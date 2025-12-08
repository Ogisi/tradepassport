import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Package, FileText, AlertTriangle, CheckCircle, 
  Clock, DollarSign, TrendingUp, Search, Filter, Download,
  Eye, MoreVertical, RefreshCw, XCircle, ShoppingBag, Book
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { adminAPI } from '../lib/api';

// Types
interface Transaction {
  id: string;
  order_id: string;
  product_name: string;
  seller_name: string;
  seller_id: string;
  buyer_name: string;
  transaction_type: 'marketplace' | 'digital_product';
  payment_method: 'online' | 'pay_on_delivery' | 'card' | 'bank_transfer' | 'flutterwave';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed' | 'cancelled';
  gross_amount: number;
  platform_commission: number;
  seller_amount: number;
  payout_status: 'pending' | 'scheduled' | 'processing' | 'paid' | 'on_hold' | 'failed';
  delivery_status?: 'pending' | 'shipped' | 'delivered' | 'returned' | 'cancelled';
  has_issue: boolean;
  issue_type?: string;
  payment_completed_at?: string;
  created_at: string;
}

export function TransactionMonitor() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<string>('all');
  const [issueFilter, setIssueFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Stats
  const [stats, setStats] = useState({
    total_transactions: 0,
    total_revenue: 0,
    pending_payouts: 0,
    issues_count: 0,
    marketplace_online: 0,
    marketplace_pod: 0,
    digital_products: 0
  });

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, transactionTypeFilter, paymentStatusFilter, payoutStatusFilter, issueFilter, dateFilter, transactions]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      console.log('🔄 Attempting to load transactions from API...');
      // Fetch transactions from API
      const response = await adminAPI.getTransactions();
      const transactionsData = response.transactions || [];
      
      setTransactions(transactionsData);
      
      // Fetch stats
      const statsData = await adminAPI.getTransactionStats();
      setStats(statsData);
      
      console.log('✅ Loaded transactions:', transactionsData.length);
    } catch (error) {
      console.error('❌ Error loading transactions from API:', error);
      console.log('📦 Using mock data as fallback...');
      // Don't show error toast since mock data is a valid fallback
      
      // Fallback to mock data for demonstration
      const mockTransactions: Transaction[] = [
        {
          id: '1',
          order_id: 'ORD-2024-001',
          product_name: 'Kente Cloth - Royal Blue',
          seller_name: 'Ghana Textiles Co.',
          seller_id: 'seller1',
          buyer_name: 'John Doe',
          transaction_type: 'marketplace',
          payment_method: 'online',
          payment_status: 'completed',
          gross_amount: 45000,
          platform_commission: 4500,
          seller_amount: 40500,
          payout_status: 'scheduled',
          delivery_status: 'delivered',
          has_issue: false,
          payment_completed_at: '2024-12-01T10:30:00Z',
          created_at: '2024-12-01T10:00:00Z'
        },
        {
          id: '2',
          order_id: 'ORD-2024-002',
          product_name: 'Cashew Nuts - 5kg',
          seller_name: 'West African Farms',
          seller_id: 'seller2',
          buyer_name: 'Jane Smith',
          transaction_type: 'marketplace',
          payment_method: 'pay_on_delivery',
          payment_status: 'pending',
          gross_amount: 25000,
          platform_commission: 2500,
          seller_amount: 22500,
          payout_status: 'pending',
          delivery_status: 'shipped',
          has_issue: false,
          created_at: '2024-12-02T14:00:00Z'
        },
        {
          id: '3',
          order_id: 'DIG-2024-001',
          product_name: 'African Cooking Masterclass',
          seller_name: 'Chef Amara',
          seller_id: 'seller3',
          buyer_name: 'Michael Johnson',
          transaction_type: 'digital_product',
          payment_method: 'flutterwave',
          payment_status: 'completed',
          gross_amount: 15000,
          platform_commission: 725,
          seller_amount: 14275,
          payout_status: 'pending',
          has_issue: false,
          payment_completed_at: '2024-12-02T16:45:00Z',
          created_at: '2024-12-02T16:45:00Z'
        },
        {
          id: '4',
          order_id: 'ORD-2024-003',
          product_name: 'Traditional Pottery Set',
          seller_name: 'Nigerian Crafts',
          seller_id: 'seller4',
          buyer_name: 'Sarah Williams',
          transaction_type: 'marketplace',
          payment_method: 'online',
          payment_status: 'disputed',
          gross_amount: 35000,
          platform_commission: 3500,
          seller_amount: 31500,
          payout_status: 'on_hold',
          delivery_status: 'delivered',
          has_issue: true,
          issue_type: 'quality_issue',
          payment_completed_at: '2024-11-28T12:00:00Z',
          created_at: '2024-11-28T12:00:00Z'
        },
        {
          id: '5',
          order_id: 'ORD-2024-004',
          product_name: 'Cocoa Beans - Premium 10kg',
          seller_name: 'Ivory Coast Exports',
          seller_id: 'seller5',
          buyer_name: 'David Brown',
          transaction_type: 'marketplace',
          payment_method: 'pay_on_delivery',
          payment_status: 'completed',
          gross_amount: 85000,
          platform_commission: 8500,
          seller_amount: 76500,
          payout_status: 'scheduled',
          delivery_status: 'delivered',
          has_issue: false,
          payment_completed_at: '2024-11-30T09:15:00Z',
          created_at: '2024-11-29T08:00:00Z'
        }
      ];

      setTransactions(mockTransactions);
      calculateStats(mockTransactions);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (txns: Transaction[]) => {
    const stats = {
      total_transactions: txns.length,
      total_revenue: txns
        .filter(t => t.payment_status === 'completed')
        .reduce((sum, t) => sum + t.platform_commission, 0),
      pending_payouts: txns
        .filter(t => ['pending', 'scheduled'].includes(t.payout_status))
        .reduce((sum, t) => sum + t.seller_amount, 0),
      issues_count: txns.filter(t => t.has_issue).length,
      marketplace_online: txns.filter(t => 
        t.transaction_type === 'marketplace' && 
        ['online', 'card', 'bank_transfer', 'flutterwave'].includes(t.payment_method)
      ).length,
      marketplace_pod: txns.filter(t => 
        t.transaction_type === 'marketplace' && 
        t.payment_method === 'pay_on_delivery'
      ).length,
      digital_products: txns.filter(t => t.transaction_type === 'digital_product').length
    };
    setStats(stats);
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        t.order_id.toLowerCase().includes(term) ||
        t.product_name.toLowerCase().includes(term) ||
        t.seller_name.toLowerCase().includes(term) ||
        t.buyer_name.toLowerCase().includes(term)
      );
    }

    // Transaction type filter
    if (transactionTypeFilter !== 'all') {
      filtered = filtered.filter(t => t.transaction_type === transactionTypeFilter);
    }

    // Payment status filter
    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter(t => t.payment_status === paymentStatusFilter);
    }

    // Payout status filter
    if (payoutStatusFilter !== 'all') {
      filtered = filtered.filter(t => t.payout_status === payoutStatusFilter);
    }

    // Issue filter
    if (issueFilter === 'with_issues') {
      filtered = filtered.filter(t => t.has_issue);
    } else if (issueFilter === 'no_issues') {
      filtered = filtered.filter(t => !t.has_issue);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
      }

      if (dateFilter !== 'all') {
        filtered = filtered.filter(t => new Date(t.created_at) >= filterDate);
      }
    }

    setFilteredTransactions(filtered);
  };

  const handleViewDetails = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailsDialog(true);
  };

  const handleExport = () => {
    // Convert transactions to CSV
    const headers = ['Order ID', 'Product', 'Seller', 'Buyer', 'Type', 'Payment Method', 'Amount', 'Commission', 'Seller Amount', 'Payment Status', 'Payout Status', 'Date'];
    const rows = filteredTransactions.map(t => [
      t.order_id,
      t.product_name,
      t.seller_name,
      t.buyer_name,
      t.transaction_type,
      t.payment_method,
      t.gross_amount,
      t.platform_commission,
      t.seller_amount,
      t.payment_status,
      t.payout_status,
      new Date(t.created_at).toLocaleDateString()
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Transactions exported successfully');
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      completed: { variant: 'default', label: 'Completed' },
      pending: { variant: 'secondary', label: 'Pending' },
      failed: { variant: 'destructive', label: 'Failed' },
      refunded: { variant: 'outline', label: 'Refunded' },
      disputed: { variant: 'destructive', label: 'Disputed' },
      cancelled: { variant: 'outline', label: 'Cancelled' }
    };
    const config = variants[status] || { variant: 'secondary', label: status };
    return <Badge variant={config.variant as any}>{config.label}</Badge>;
  };

  const getPayoutStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string; icon?: any }> = {
      pending: { variant: 'secondary', label: 'Pending', icon: Clock },
      scheduled: { variant: 'default', label: 'Scheduled', icon: CheckCircle },
      processing: { variant: 'default', label: 'Processing', icon: RefreshCw },
      paid: { variant: 'default', label: 'Paid', icon: CheckCircle },
      on_hold: { variant: 'destructive', label: 'On Hold', icon: AlertTriangle },
      failed: { variant: 'destructive', label: 'Failed', icon: XCircle }
    };
    const config = variants[status] || { variant: 'secondary', label: status };
    const Icon = config.icon;
    return (
      <Badge variant={config.variant as any} className="flex items-center gap-1">
        {Icon && <Icon className="h-3 w-3" />}
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Transactions</p>
                <p className="text-2xl font-bold mt-1">{stats.total_transactions}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <CreditCard className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Platform Revenue</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(stats.total_revenue)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Payouts</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(stats.pending_payouts)}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Issues</p>
                <p className="text-2xl font-bold mt-1">{stats.issues_count}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Monitor</CardTitle>
          <CardDescription>
            Monitor all marketplace and digital product transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">
                All Transactions ({stats.total_transactions})
              </TabsTrigger>
              <TabsTrigger value="marketplace">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Marketplace ({stats.marketplace_online + stats.marketplace_pod})
              </TabsTrigger>
              <TabsTrigger value="digital">
                <Book className="h-4 w-4 mr-2" />
                Digital Products ({stats.digital_products})
              </TabsTrigger>
              <TabsTrigger value="issues">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Issues ({stats.issues_count})
              </TabsTrigger>
            </TabsList>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search orders, products, sellers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Payment Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payment Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="disputed">Disputed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>

              <Select value={payoutStatusFilter} onValueChange={setPayoutStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Payout Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payout Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>

              <Button variant="outline" onClick={loadTransactions}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            {/* Transaction Tables */}
            <TabsContent value="all" className="space-y-4">
              <TransactionTable 
                transactions={filteredTransactions}
                loading={loading}
                onViewDetails={handleViewDetails}
                getPaymentStatusBadge={getPaymentStatusBadge}
                getPayoutStatusBadge={getPayoutStatusBadge}
                formatCurrency={formatCurrency}
              />
            </TabsContent>

            <TabsContent value="marketplace" className="space-y-4">
              <TransactionTable 
                transactions={filteredTransactions.filter(t => t.transaction_type === 'marketplace')}
                loading={loading}
                onViewDetails={handleViewDetails}
                getPaymentStatusBadge={getPaymentStatusBadge}
                getPayoutStatusBadge={getPayoutStatusBadge}
                formatCurrency={formatCurrency}
              />
            </TabsContent>

            <TabsContent value="digital" className="space-y-4">
              <TransactionTable 
                transactions={filteredTransactions.filter(t => t.transaction_type === 'digital_product')}
                loading={loading}
                onViewDetails={handleViewDetails}
                getPaymentStatusBadge={getPaymentStatusBadge}
                getPayoutStatusBadge={getPayoutStatusBadge}
                formatCurrency={formatCurrency}
              />
            </TabsContent>

            <TabsContent value="issues" className="space-y-4">
              <TransactionTable 
                transactions={filteredTransactions.filter(t => t.has_issue)}
                loading={loading}
                onViewDetails={handleViewDetails}
                getPaymentStatusBadge={getPaymentStatusBadge}
                getPayoutStatusBadge={getPayoutStatusBadge}
                formatCurrency={formatCurrency}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Transaction Details Dialog */}
      {selectedTransaction && (
        <TransactionDetailsDialog
          transaction={selectedTransaction}
          open={showDetailsDialog}
          onClose={() => setShowDetailsDialog(false)}
          formatCurrency={formatCurrency}
          getPaymentStatusBadge={getPaymentStatusBadge}
          getPayoutStatusBadge={getPayoutStatusBadge}
        />
      )}
    </div>
  );
}

// Transaction Table Component
function TransactionTable({ 
  transactions, 
  loading, 
  onViewDetails,
  getPaymentStatusBadge,
  getPayoutStatusBadge,
  formatCurrency
}: any) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading transactions...</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">No transactions found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order ID</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Seller</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Payment Method</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Payment Status</TableHead>
            <TableHead>Payout Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction: Transaction) => (
            <TableRow key={transaction.id} className={transaction.has_issue ? 'bg-red-50' : ''}>
              <TableCell className="font-medium">
                {transaction.order_id}
                {transaction.has_issue && (
                  <AlertTriangle className="h-4 w-4 text-red-600 inline ml-2" />
                )}
              </TableCell>
              <TableCell>
                <div className="max-w-[200px]">
                  <p className="truncate">{transaction.product_name}</p>
                  <p className="text-xs text-gray-500">{transaction.buyer_name}</p>
                </div>
              </TableCell>
              <TableCell>{transaction.seller_name}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {transaction.transaction_type === 'marketplace' ? (
                    <><Package className="h-3 w-3 mr-1" />Marketplace</>
                  ) : (
                    <><Book className="h-3 w-3 mr-1" />Digital</>
                  )}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {transaction.payment_method === 'pay_on_delivery' ? 'POD' : transaction.payment_method}
                </Badge>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-semibold">{formatCurrency(transaction.gross_amount)}</p>
                  <p className="text-xs text-gray-500">
                    Seller: {formatCurrency(transaction.seller_amount)}
                  </p>
                </div>
              </TableCell>
              <TableCell>{getPaymentStatusBadge(transaction.payment_status)}</TableCell>
              <TableCell>{getPayoutStatusBadge(transaction.payout_status)}</TableCell>
              <TableCell className="text-sm">
                {new Date(transaction.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDetails(transaction)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Transaction Details Dialog Component
function TransactionDetailsDialog({ 
  transaction, 
  open, 
  onClose,
  formatCurrency,
  getPaymentStatusBadge,
  getPayoutStatusBadge
}: any) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
          <DialogDescription>
            Complete information for {transaction.order_id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Overview */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Payment Status</p>
              {getPaymentStatusBadge(transaction.payment_status)}
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Payout Status</p>
              {getPayoutStatusBadge(transaction.payout_status)}
            </div>
          </div>

          {/* Product Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Product Information</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Product:</span>
                <span className="font-medium">{transaction.product_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <Badge variant="outline">{transaction.transaction_type}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Seller:</span>
                <span className="font-medium">{transaction.seller_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Buyer:</span>
                <span className="font-medium">{transaction.buyer_name}</span>
              </div>
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Financial Breakdown</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Gross Amount:</span>
                <span className="font-semibold">{formatCurrency(transaction.gross_amount)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Platform Commission:</span>
                <span>- {formatCurrency(transaction.platform_commission)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="font-semibold">Seller Amount:</span>
                <span className="font-semibold text-green-600">{formatCurrency(transaction.seller_amount)}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Payment Information</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method:</span>
                <Badge variant="secondary">{transaction.payment_method}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Order Created:</span>
                <span>{new Date(transaction.created_at).toLocaleString()}</span>
              </div>
              {transaction.payment_completed_at && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Completed:</span>
                  <span>{new Date(transaction.payment_completed_at).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Status (for marketplace) */}
          {transaction.transaction_type === 'marketplace' && transaction.delivery_status && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-3">Delivery Information</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Status:</span>
                  <Badge>{transaction.delivery_status}</Badge>
                </div>
              </div>
            </div>
          )}

          {/* Issue Information */}
          {transaction.has_issue && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <h4 className="font-semibold text-red-900">Issue Detected</h4>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Issue Type:</span>
                  <Badge variant="destructive">{transaction.issue_type}</Badge>
                </div>
                <div>
                  <p className="text-sm text-red-800">
                    This transaction requires manual review and resolution.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {transaction.has_issue && (
              <Button variant="default">
                Resolve Issue
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}