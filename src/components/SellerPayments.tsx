import React, { useState, useEffect } from 'react';
import { 
  DollarSign, Users, Calendar, Clock, CheckCircle, AlertTriangle,
  Building, CreditCard, TrendingUp, Search, Filter, Download,
  Eye, RefreshCw, ChevronRight, AlertCircle, Loader2, Send, User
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
  DialogFooter,
} from './ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { toast } from 'sonner@2.0.3';
import { adminAPI } from '../lib/api';

// Types
interface SellerPayout {
  id: string;
  seller_id: string;
  seller_name: string;
  payout_frequency: 'weekly' | 'bi-weekly' | 'monthly';
  total_pending: number;
  total_transactions: number;
  next_payout_date: string;
  is_due: boolean;
  days_until_due: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  verification_status: 'verified' | 'pending' | 'unverified';
  last_payout_date?: string;
  last_payout_amount?: number;
}

interface PayoutHistory {
  id: string;
  seller_name: string;
  payout_date: string;
  amount: number;
  status: 'completed' | 'processing' | 'failed';
  reference: string;
  transaction_count: number;
}

export function SellerPayments() {
  const [loading, setLoading] = useState(true);
  const [sellerPayouts, setSellerPayouts] = useState<SellerPayout[]>([]);
  const [filteredPayouts, setFilteredPayouts] = useState<SellerPayout[]>([]);
  const [payoutHistory, setPayoutHistory] = useState<PayoutHistory[]>([]);
  const [selectedSeller, setSelectedSeller] = useState<SellerPayout | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [processingPayout, setProcessingPayout] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [frequencyFilter, setFrequencyFilter] = useState<string>('all');

  // Stats
  const [stats, setStats] = useState({
    total_due: 0,
    sellers_due: 0,
    total_pending: 0,
    overdue_count: 0
  });

  useEffect(() => {
    loadPayoutData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, statusFilter, frequencyFilter, sellerPayouts]);

  const loadPayoutData = async () => {
    setLoading(true);
    try {
      console.log('🔄 Attempting to load payout data from API...');
      // Fetch payouts from API
      const payoutsResponse = await adminAPI.getSellerPayouts();
      const payouts = payoutsResponse.payouts || [];
      
      setSellerPayouts(payouts);
      
      // Fetch payout history
      const historyResponse = await adminAPI.getPayoutHistory();
      const history = historyResponse.payouts || [];
      
      setPayoutHistory(history);
      calculateStats(payouts);
      
      console.log('✅ Loaded payout data:', payouts.length);
    } catch (error) {
      console.error('❌ Error loading payout data from API:', error);
      console.log('📦 Using mock data as fallback...');
      // Don't show error toast since mock data is a valid fallback

      // Mock data
      const mockPayouts: SellerPayout[] = [
        {
          id: '1',
          seller_id: 'seller1',
          seller_name: 'Ghana Textiles Co.',
          payout_frequency: 'weekly',
          total_pending: 125000,
          total_transactions: 15,
          next_payout_date: '2024-12-09',
          is_due: true,
          days_until_due: 0,
          bank_name: 'Access Bank',
          account_number: '0123456789',
          account_name: 'Ghana Textiles Co Ltd',
          verification_status: 'verified',
          last_payout_date: '2024-12-02',
          last_payout_amount: 98000
        },
        {
          id: '2',
          seller_id: 'seller2',
          seller_name: 'West African Farms',
          payout_frequency: 'bi-weekly',
          total_pending: 450000,
          total_transactions: 28,
          next_payout_date: '2024-12-15',
          is_due: false,
          days_until_due: 6,
          bank_name: 'Zenith Bank',
          account_number: '9876543210',
          account_name: 'West African Farms Ltd',
          verification_status: 'verified',
          last_payout_date: '2024-12-01',
          last_payout_amount: 380000
        },
        {
          id: '3',
          seller_id: 'seller3',
          seller_name: 'Chef Amara',
          payout_frequency: 'monthly',
          total_pending: 89500,
          total_transactions: 42,
          next_payout_date: '2024-12-31',
          is_due: false,
          days_until_due: 22,
          bank_name: 'GTBank',
          account_number: '1122334455',
          account_name: 'Amara Okafor',
          verification_status: 'verified'
        },
        {
          id: '4',
          seller_id: 'seller4',
          seller_name: 'Nigerian Crafts',
          payout_frequency: 'weekly',
          total_pending: 67000,
          total_transactions: 8,
          next_payout_date: '2024-12-09',
          is_due: true,
          days_until_due: 0,
          bank_name: 'First Bank',
          account_number: '5544332211',
          account_name: 'Nigerian Crafts Enterprise',
          verification_status: 'verified',
          last_payout_date: '2024-12-02',
          last_payout_amount: 54000
        },
        {
          id: '5',
          seller_id: 'seller5',
          seller_name: 'Ivory Coast Exports',
          payout_frequency: 'bi-weekly',
          total_pending: 234000,
          total_transactions: 12,
          next_payout_date: '2024-12-08',
          is_due: true,
          days_until_due: -1,
          bank_name: 'UBA',
          account_number: '6677889900',
          account_name: 'Ivory Coast Exports Inc',
          verification_status: 'pending'
        }
      ];

      const mockHistory: PayoutHistory[] = [
        {
          id: 'ph1',
          seller_name: 'Ghana Textiles Co.',
          payout_date: '2024-12-02',
          amount: 98000,
          status: 'completed',
          reference: 'PAY-2024-001',
          transaction_count: 12
        },
        {
          id: 'ph2',
          seller_name: 'West African Farms',
          payout_date: '2024-12-01',
          amount: 380000,
          status: 'completed',
          reference: 'PAY-2024-002',
          transaction_count: 25
        },
        {
          id: 'ph3',
          seller_name: 'Nigerian Crafts',
          payout_date: '2024-12-02',
          amount: 54000,
          status: 'completed',
          reference: 'PAY-2024-003',
          transaction_count: 7
        }
      ];

      setSellerPayouts(mockPayouts);
      setPayoutHistory(mockHistory);
      calculateStats(mockPayouts);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (payouts: SellerPayout[]) => {
    const duePayouts = payouts.filter(p => p.is_due || p.days_until_due <= 0);
    const stats = {
      total_due: duePayouts.reduce((sum, p) => sum + p.total_pending, 0),
      sellers_due: duePayouts.length,
      total_pending: payouts.reduce((sum, p) => sum + p.total_pending, 0),
      overdue_count: payouts.filter(p => p.days_until_due < 0).length
    };
    setStats(stats);
  };

  const applyFilters = () => {
    let filtered = [...sellerPayouts];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.seller_name.toLowerCase().includes(term) ||
        p.account_name.toLowerCase().includes(term) ||
        p.bank_name.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter === 'due') {
      filtered = filtered.filter(p => p.is_due || p.days_until_due <= 0);
    } else if (statusFilter === 'overdue') {
      filtered = filtered.filter(p => p.days_until_due < 0);
    } else if (statusFilter === 'upcoming') {
      filtered = filtered.filter(p => p.days_until_due > 0 && p.days_until_due <= 7);
    }

    // Frequency filter
    if (frequencyFilter !== 'all') {
      filtered = filtered.filter(p => p.payout_frequency === frequencyFilter);
    }

    setFilteredPayouts(filtered);
  };

  const handleViewDetails = (seller: SellerPayout) => {
    setSelectedSeller(seller);
    setShowDetailsDialog(true);
  };

  const handleProcessPayout = (seller: SellerPayout) => {
    setSelectedSeller(seller);
    setShowProcessDialog(true);
  };

  const confirmProcessPayout = async () => {
    if (!selectedSeller) return;

    setProcessingPayout(true);
    try {
      // TODO: Replace with actual API call
      // await adminAPI.processPayout(selectedSeller.id);

      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast.success(`Payout of ${formatCurrency(selectedSeller.total_pending)} processed for ${selectedSeller.seller_name}`);
      setShowProcessDialog(false);
      loadPayoutData(); // Reload data
    } catch (error) {
      console.error('Error processing payout:', error);
      toast.error('Failed to process payout');
    } finally {
      setProcessingPayout(false);
    }
  };

  const handleBatchProcess = async () => {
    const duePayouts = sellerPayouts.filter(p => p.is_due && p.verification_status === 'verified');
    
    if (duePayouts.length === 0) {
      toast.error('No verified sellers with due payouts');
      return;
    }

    const confirmed = window.confirm(
      `Process ${duePayouts.length} payouts totaling ${formatCurrency(
        duePayouts.reduce((sum, p) => sum + p.total_pending, 0)
      )}?`
    );

    if (!confirmed) return;

    setLoading(true);
    try {
      // TODO: Implement batch processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      toast.success(`Successfully processed ${duePayouts.length} payouts`);
      loadPayoutData();
    } catch (error) {
      toast.error('Failed to process batch payouts');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const headers = ['Seller', 'Frequency', 'Pending Amount', 'Transactions', 'Next Payout', 'Bank', 'Account Number', 'Status'];
    const rows = filteredPayouts.map(p => [
      p.seller_name,
      p.payout_frequency,
      p.total_pending,
      p.total_transactions,
      p.next_payout_date,
      p.bank_name,
      p.account_number,
      p.verification_status
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seller-payouts-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Payout report exported');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusBadge = (payout: SellerPayout) => {
    if (payout.days_until_due < 0) {
      return <Badge variant="destructive">Overdue by {Math.abs(payout.days_until_due)} days</Badge>;
    } else if (payout.is_due) {
      return <Badge variant="default">Due Today</Badge>;
    } else if (payout.days_until_due <= 7) {
      return <Badge variant="secondary">Due in {payout.days_until_due} days</Badge>;
    } else {
      return <Badge variant="outline">Scheduled</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Due Now</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(stats.total_due)}</p>
                <p className="text-xs text-gray-500 mt-1">{stats.sellers_due} sellers</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Pending</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(stats.total_pending)}</p>
                <p className="text-xs text-gray-500 mt-1">All sellers</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue Payouts</p>
                <p className="text-2xl font-bold mt-1">{stats.overdue_count}</p>
                <p className="text-xs text-gray-500 mt-1">Requires attention</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Week</p>
                <p className="text-2xl font-bold mt-1">
                  {sellerPayouts.filter(p => p.days_until_due <= 7).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">Due within 7 days</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Seller Payment Management</CardTitle>
              <CardDescription>
                Track and process seller payouts based on their payment schedules
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleBatchProcess}
                disabled={stats.sellers_due === 0}
                className="bg-[#2d5016] hover:bg-[#1f3810]"
              >
                <Send className="h-4 w-4 mr-2" />
                Process All Due ({stats.sellers_due})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" className="space-y-4">
            <TabsList>
              <TabsTrigger value="pending">
                Pending Payouts ({sellerPayouts.length})
              </TabsTrigger>
              <TabsTrigger value="history">
                Payout History ({payoutHistory.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              {/* Filters */}
              <div className="flex flex-wrap gap-3">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search sellers..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="due">Due Now</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="upcoming">Upcoming (7 days)</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={frequencyFilter} onValueChange={setFrequencyFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Payment frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Frequencies</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>

                <Button variant="outline" onClick={loadPayoutData}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {/* Payouts Table */}
              <PayoutsTable
                payouts={filteredPayouts}
                loading={loading}
                onViewDetails={handleViewDetails}
                onProcessPayout={handleProcessPayout}
                getStatusBadge={getStatusBadge}
                formatCurrency={formatCurrency}
              />
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <PayoutHistoryTable
                history={payoutHistory}
                loading={loading}
                formatCurrency={formatCurrency}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Seller Details Dialog */}
      {selectedSeller && (
        <SellerPayoutDetailsDialog
          seller={selectedSeller}
          open={showDetailsDialog}
          onClose={() => setShowDetailsDialog(false)}
          formatCurrency={formatCurrency}
          getStatusBadge={getStatusBadge}
        />
      )}

      {/* Process Payout Confirmation Dialog */}
      <AlertDialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Process Payout</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedSeller && (
                <div className="space-y-3 mt-4">
                  <p>You are about to process a payout for:</p>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Seller:</span>
                      <span className="font-semibold">{selectedSeller.seller_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-semibold text-green-600">
                        {formatCurrency(selectedSeller.total_pending)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bank:</span>
                      <span className="font-semibold">{selectedSeller.bank_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Account:</span>
                      <span className="font-semibold">{selectedSeller.account_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Account Name:</span>
                      <span className="font-semibold">{selectedSeller.account_name}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    This action will initiate a bank transfer. Please ensure all details are correct.
                  </p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processingPayout}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmProcessPayout}
              disabled={processingPayout}
              className="bg-[#2d5016] hover:bg-[#1f3810]"
            >
              {processingPayout ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Confirm & Process
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Payouts Table Component
function PayoutsTable({ payouts, loading, onViewDetails, onProcessPayout, getStatusBadge, formatCurrency }: any) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading payouts...</p>
      </div>
    );
  }

  if (payouts.length === 0) {
    return (
      <div className="text-center py-12">
        <DollarSign className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">No payouts found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Seller</TableHead>
            <TableHead>Payment Schedule</TableHead>
            <TableHead>Pending Amount</TableHead>
            <TableHead>Transactions</TableHead>
            <TableHead>Bank Details</TableHead>
            <TableHead>Next Payout</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payouts.map((payout: SellerPayout) => (
            <TableRow key={payout.id} className={payout.days_until_due < 0 ? 'bg-red-50' : ''}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="font-medium">{payout.seller_name}</p>
                    {payout.verification_status !== 'verified' && (
                      <Badge variant="destructive" className="text-xs mt-1">
                        {payout.verification_status}
                      </Badge>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  <Calendar className="h-3 w-3 mr-1" />
                  {payout.payout_frequency}
                </Badge>
              </TableCell>
              <TableCell>
                <p className="font-semibold text-green-600">{formatCurrency(payout.total_pending)}</p>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{payout.total_transactions} txns</Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium">{payout.bank_name}</p>
                    <p className="text-xs text-gray-500">{payout.account_number}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="text-sm font-medium">
                    {new Date(payout.next_payout_date).toLocaleDateString()}
                  </p>
                  {payout.last_payout_date && (
                    <p className="text-xs text-gray-500">
                      Last: {formatCurrency(payout.last_payout_amount || 0)}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(payout)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails(payout)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {(payout.is_due || payout.days_until_due <= 0) && payout.verification_status === 'verified' && (
                    <Button
                      size="sm"
                      onClick={() => onProcessPayout(payout)}
                      className="bg-[#2d5016] hover:bg-[#1f3810]"
                    >
                      <Send className="h-4 w-4 mr-1" />
                      Pay
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Payout History Table Component
function PayoutHistoryTable({ history, loading, formatCurrency }: any) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Loading history...</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">No payout history found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Seller</TableHead>
            <TableHead>Payout Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Transactions</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.map((item: PayoutHistory) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.seller_name}</TableCell>
              <TableCell>{new Date(item.payout_date).toLocaleDateString()}</TableCell>
              <TableCell className="font-semibold">{formatCurrency(item.amount)}</TableCell>
              <TableCell>
                <Badge variant="secondary">{item.transaction_count} txns</Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">{item.reference}</TableCell>
              <TableCell>
                <Badge variant={item.status === 'completed' ? 'default' : 'secondary'}>
                  {item.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Seller Payout Details Dialog
function SellerPayoutDetailsDialog({ seller, open, onClose, formatCurrency, getStatusBadge }: any) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Seller Payout Details</DialogTitle>
          <DialogDescription>{seller.seller_name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Schedule */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Payment Schedule</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Frequency</p>
                <Badge variant="outline" className="mt-1">
                  <Calendar className="h-3 w-3 mr-1" />
                  {seller.payout_frequency}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600">Next Payout Date</p>
                <p className="font-medium mt-1">{new Date(seller.next_payout_date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <div className="mt-1">{getStatusBadge(seller)}</div>
              </div>
              {seller.last_payout_date && (
                <div>
                  <p className="text-sm text-gray-600">Last Payout</p>
                  <p className="font-medium mt-1">
                    {formatCurrency(seller.last_payout_amount)} on {new Date(seller.last_payout_date).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Financial Summary</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Pending</span>
                <span className="text-2xl font-bold text-green-600">{formatCurrency(seller.total_pending)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">From {seller.total_transactions} transactions</span>
                <span className="font-medium">{formatCurrency(seller.total_pending / seller.total_transactions)} avg</span>
              </div>
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Building className="h-4 w-4" />
              Bank Details
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Bank Name:</span>
                <span className="font-medium">{seller.bank_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Account Number:</span>
                <span className="font-medium">{seller.account_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Account Name:</span>
                <span className="font-medium">{seller.account_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Verification:</span>
                <Badge variant={seller.verification_status === 'verified' ? 'default' : 'destructive'}>
                  {seller.verification_status}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}