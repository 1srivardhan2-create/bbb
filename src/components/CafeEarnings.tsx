import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  CreditCard, 
  Banknote, 
  ShoppingBag, 
  CheckCircle, 
  Clock,
  Calendar,
  TrendingDown,
  Wallet,
  Download,
  Search,
  Filter,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  IndianRupee
} from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart
} from 'recharts';
import { PAYMENT_STATUS } from './PaymentStatusTracker';
import { getTodayEarningsSummary } from '../utils/cafeEarningsTracker';
import { safeStorage } from '../utils/safeStorage';

interface TodayEarnings {
  total: number;
  cashCollected: number;
  totalOrders: number;
  cashCollectionCount: number;
}

interface OrderEarning {
  orderNumber: string;
  meetupName: string;
  groupName: string;
  totalAmount: number;
  onlinePaid: number;
  cashCollected: number;
  remainingBalance: number;
  orderDate: string;
  orderTime: string;
  status: string;
}

export default function CafeEarnings() {
  const [todayEarnings, setTodayEarnings] = useState<TodayEarnings>({
    total: 0,
    cashCollected: 0,
    totalOrders: 0,
    cashCollectionCount: 0,
  });
  const [orderEarnings, setOrderEarnings] = useState<OrderEarning[]>([]);
  
  // New state for advanced features
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [yearlyViewYear, setYearlyViewYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    calculateEarnings();
    // Auto-update every 3 seconds for real-time sync
    const interval = setInterval(calculateEarnings, 3000);
    return () => clearInterval(interval);
  }, []);

  const calculateEarnings = () => {
    // Get actual completed orders earnings from the tracker
    const trackerEarnings = getTodayEarningsSummary();

    const allOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
    
    // Filter today's orders (all statuses except rejected)
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const todayOrders = allOrders.filter((order: any) => {
      if (order.status === 'rejected') return false;
      const orderDate = new Date(order.createdAt || order.orderDate);
      return orderDate >= todayStart;
    });

    let totalCash = 0;
    let cashPaymentCount = 0;
    const orderDetails: OrderEarning[] = [];

    todayOrders.forEach((order: any) => {
      let orderCash = 0;

      // Get payment data from PAYMENT_STATUS (single source of truth)
      if (order.groupCode && PAYMENT_STATUS[order.groupCode]) {
        const paymentData = PAYMENT_STATUS[order.groupCode];
        const members = Object.values(paymentData) as any[];

        // Calculate cash collected
        orderCash = members
          .filter(m => m.paymentType === 'cash' && m.status === 'cash-collected')
          .reduce((sum, m) => sum + m.amount, 0);

        // Count cash collections only
        const cashPayments = members.filter(m => m.paymentType === 'cash' && m.status === 'cash-collected').length;
        cashPaymentCount += cashPayments;
      }

      // Add cash to earnings
      totalCash += orderCash;

      // Only show completed orders in breakdown (status: 'completed' means DONE was pressed)
      if (order.status === 'completed' && orderCash > 0) {
        orderDetails.push({
          orderNumber: order.orderNumber,
          meetupName: order.meetupName,
          groupName: order.groupName,
          totalAmount: order.totalAmount,
          onlinePaid: 0, // No online payments
          cashCollected: orderCash,
          remainingBalance: order.totalAmount - orderCash,
          orderDate: order.orderDate,
          orderTime: order.orderTime,
          status: order.status,
        });
      }
    });

    // Use tracker earnings from completed orders (DONE button pressed)
    // This is the official earnings count
    const finalTotal = trackerEarnings.total;
    const finalCash = trackerEarnings.cash;

    setTodayEarnings({
      total: finalTotal,
      cashCollected: finalCash,
      totalOrders: todayOrders.length,
      cashCollectionCount: trackerEarnings.ordersCount,
    });

    setOrderEarnings(orderDetails);
  };

  // Calculate REAL monthly totals from actual orders
  const calculateMonthlyTotals = () => {
    const allOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
    const monthStart = new Date(selectedYear, selectedMonth, 1);
    const monthEnd = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);

    let monthTotal = 0;
    let monthOrders = 0;

    allOrders.forEach((order: any) => {
      if (order.status !== 'completed') return;
      
      const orderDate = new Date(order.createdAt || order.orderDate);
      if (orderDate >= monthStart && orderDate <= monthEnd) {
        // Get cash collected from PAYMENT_STATUS
        if (order.groupCode && PAYMENT_STATUS[order.groupCode]) {
          const paymentData = PAYMENT_STATUS[order.groupCode];
          const members = Object.values(paymentData) as any[];
          const cashCollected = members
            .filter((m: any) => m.paymentType === 'cash' && m.status === 'cash-collected')
            .reduce((sum: number, m: any) => sum + m.amount, 0);
          
          if (cashCollected > 0) {
            monthTotal += cashCollected;
            monthOrders++;
          }
        }
      }
    });

    return {
      total: monthTotal,
      orders: monthOrders,
      avgOrder: monthOrders > 0 ? monthTotal / monthOrders : 0
    };
  };

  // Calculate REAL yearly totals from actual orders
  const calculateYearlyTotals = () => {
    const allOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
    const yearStart = new Date(yearlyViewYear, 0, 1);
    const yearEnd = new Date(yearlyViewYear, 11, 31, 23, 59, 59);

    let yearTotal = 0;
    let yearOrders = 0;

    allOrders.forEach((order: any) => {
      if (order.status !== 'completed') return;
      
      const orderDate = new Date(order.createdAt || order.orderDate);
      if (orderDate >= yearStart && orderDate <= yearEnd) {
        // Get cash collected from PAYMENT_STATUS
        if (order.groupCode && PAYMENT_STATUS[order.groupCode]) {
          const paymentData = PAYMENT_STATUS[order.groupCode];
          const members = Object.values(paymentData) as any[];
          const cashCollected = members
            .filter((m: any) => m.paymentType === 'cash' && m.status === 'cash-collected')
            .reduce((sum: number, m: any) => sum + m.amount, 0);
          
          if (cashCollected > 0) {
            yearTotal += cashCollected;
            yearOrders++;
          }
        }
      }
    });

    return {
      total: yearTotal,
      orders: yearOrders
    };
  };

  // Calculate REAL lifetime earnings
  const calculateLifetimeEarnings = () => {
    const allOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
    let lifetimeTotal = 0;

    allOrders.forEach((order: any) => {
      if (order.status !== 'completed') return;
      
      // Get cash collected from PAYMENT_STATUS
      if (order.groupCode && PAYMENT_STATUS[order.groupCode]) {
        const paymentData = PAYMENT_STATUS[order.groupCode];
        const members = Object.values(paymentData) as any[];
        const cashCollected = members
          .filter((m: any) => m.paymentType === 'cash' && m.status === 'cash-collected')
          .reduce((sum: number, m: any) => sum + m.amount, 0);
        
        lifetimeTotal += cashCollected;
      }
    });

    return lifetimeTotal;
  };

  // Get real calculations
  const monthlyData = calculateMonthlyTotals();
  const monthlyTotal = monthlyData.total;
  const monthlyOrders = monthlyData.orders;
  const monthlyAvgOrder = monthlyData.avgOrder;

  const yearlyCalc = calculateYearlyTotals();
  const yearlyTotal = yearlyCalc.total;

  const lifetimeEarnings = calculateLifetimeEarnings();

  // Calculate yesterday's earnings for comparison
  const calculateYesterdayEarnings = () => {
    const allOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59);

    let yesterdayTotal = 0;

    allOrders.forEach((order: any) => {
      if (order.status !== 'completed') return;
      
      const orderDate = new Date(order.createdAt || order.orderDate);
      if (orderDate >= yesterdayStart && orderDate <= yesterdayEnd) {
        if (order.groupCode && PAYMENT_STATUS[order.groupCode]) {
          const paymentData = PAYMENT_STATUS[order.groupCode];
          const members = Object.values(paymentData) as any[];
          const cashCollected = members
            .filter((m: any) => m.paymentType === 'cash' && m.status === 'cash-collected')
            .reduce((sum: number, m: any) => sum + m.amount, 0);
          
          yesterdayTotal += cashCollected;
        }
      }
    });

    return yesterdayTotal;
  };

  const yesterdayEarnings = calculateYesterdayEarnings();
  const todayVsYesterday = yesterdayEarnings > 0 
    ? ((todayEarnings.total - yesterdayEarnings) / yesterdayEarnings * 100).toFixed(1)
    : '0.0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Earnings Dashboard
          </h1>
          <p className="text-slate-600">
            Complete financial overview and analytics • {new Date().toLocaleDateString('en-IN', { 
              weekday: 'long',
              day: 'numeric', 
              month: 'long',
              year: 'numeric'
            })}
          </p>
        </div>

        {/* Top 4 Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Today's Earnings */}
          <Card className="p-6 bg-white border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-3 rounded-xl">
                <IndianRupee className="w-6 h-6 text-green-700" />
              </div>
              {parseFloat(todayVsYesterday) > 0 ? (
                <Badge className="bg-green-100 text-green-700 border-none">
                  <ArrowUpRight className="w-3 h-3 mr-1" />
                  {todayVsYesterday}%
                </Badge>
              ) : (
                <Badge className="bg-red-100 text-red-700 border-none">
                  <ArrowDownRight className="w-3 h-3 mr-1" />
                  {Math.abs(parseFloat(todayVsYesterday))}%
                </Badge>
              )}
            </div>
            <h3 className="text-sm text-slate-600 mb-2">Today's Earnings</h3>
            <div className="text-3xl font-bold text-slate-900 mb-3">
              ₹{todayEarnings.total.toLocaleString('en-IN')}
            </div>
            
            {/* Payment Breakdown - Cash Only */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-amber-100 p-1.5 rounded">
                    <Banknote className="w-3.5 h-3.5 text-amber-700" />
                  </div>
                  <span className="text-xs text-slate-600">Cash Collected</span>
                </div>
                <span className="text-sm font-semibold text-amber-700">
                  ₹{todayEarnings.cashCollected.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>

          {/* 2. This Month's Earnings */}
          <Card className="p-6 bg-white border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 p-3 rounded-xl">
                <Calendar className="w-6 h-6 text-blue-700" />
              </div>
            </div>
            <h3 className="text-sm text-slate-600 mb-2">This Month</h3>
            <div className="text-3xl font-bold text-slate-900 mb-2">
              ₹{monthlyTotal.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-slate-500">{monthlyOrders} orders completed</p>
          </Card>

          {/* 3. This Year's Earnings */}
          <Card className="p-6 bg-white border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-3 rounded-xl">
                <BarChart3 className="w-6 h-6 text-purple-700" />
              </div>
            </div>
            <h3 className="text-sm text-slate-600 mb-2">This Year</h3>
            <div className="text-3xl font-bold text-slate-900 mb-2">
              ₹{yearlyTotal.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-slate-500">Year-to-date earnings</p>
          </Card>

          {/* 4. Total Lifetime Earnings */}
          <Card className="p-6 bg-gradient-to-br from-amber-600 to-orange-700 border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-white">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-white/20 text-white border-none">
                All Time
              </Badge>
            </div>
            <h3 className="text-sm text-white/80 mb-2">Lifetime Earnings</h3>
            <div className="text-3xl font-bold mb-2">
              ₹{lifetimeEarnings.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-white/70">Since café joined platform</p>
          </Card>
        </div>

        {/* Monthly Earnings Section */}
        <Card className="p-6 bg-white border-none shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Monthly Earnings</h2>
              <p className="text-sm text-slate-600">Cash and online payment breakdown</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => (
                    <SelectItem key={i} value={i.toString()}>{month}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2025, 2026].map((year) => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Monthly Payment Type Cards - Cash Only */}
          <div className="grid grid-cols-1 gap-6 mb-6">
            {/* Cash Payments Card */}
            <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-gradient-to-br from-amber-600 to-orange-600 p-4 rounded-2xl shadow-lg">
                  <Banknote className="w-8 h-8 text-white" />
                </div>
                <Badge className="bg-amber-600 text-white border-none text-xs px-3 py-1">
                  Cash Only
                </Badge>
              </div>
              <h3 className="text-sm text-amber-700 font-medium mb-2">Cash Payments</h3>
              <div className="text-4xl font-bold text-amber-900 mb-3">
                ₹{monthlyTotal.toLocaleString('en-IN')}
              </div>
              <div className="space-y-2 pt-3 border-t border-amber-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Cash at Counter</span>
                  <span className="font-semibold text-amber-900">₹{Math.round(monthlyTotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Transactions</span>
                  <span className="font-semibold text-amber-900">{monthlyOrders}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Avg Transaction</span>
                  <span className="font-semibold text-amber-900">₹{Math.round(monthlyAvgOrder).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Monthly Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-green-700" />
                <span className="text-sm text-green-900 font-medium">Total Revenue</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                ₹{monthlyTotal.toLocaleString('en-IN')}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag className="w-5 h-5 text-blue-700" />
                <span className="text-sm text-blue-900 font-medium">Total Orders</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {monthlyOrders}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-purple-700" />
                <span className="text-sm text-purple-900 font-medium">Avg Order Value</span>
              </div>
              <div className="text-2xl font-bold text-purple-900">
                ₹{Math.round(monthlyAvgOrder).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </Card>

        {/* Yearly Earnings Section */}
        <Card className="p-6 bg-white border-none shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Yearly Earnings</h2>
              <p className="text-sm text-slate-600">Cash and online payment breakdown</p>
            </div>
            <Select value={yearlyViewYear.toString()} onValueChange={(v) => setYearlyViewYear(parseInt(v))}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2026].map((year) => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Yearly Payment Type Cards - Cash Only */}
          <div className="grid grid-cols-1 gap-6">
            {/* Cash Payments Card */}
            <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-gradient-to-br from-amber-600 to-orange-600 p-4 rounded-2xl shadow-lg">
                  <Banknote className="w-8 h-8 text-white" />
                </div>
                <Badge className="bg-amber-600 text-white border-none text-xs px-3 py-1">
                  Cash Only
                </Badge>
              </div>
              <h3 className="text-sm text-amber-700 font-medium mb-2">Cash Payments</h3>
              <div className="text-4xl font-bold text-amber-900 mb-3">
                ₹{yearlyTotal.toLocaleString('en-IN')}
              </div>
              <div className="space-y-2 pt-3 border-t border-amber-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Cash at Counter</span>
                  <span className="font-semibold text-amber-900">₹{Math.round(yearlyTotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Avg Monthly Cash</span>
                  <span className="font-semibold text-amber-900">₹{Math.round(yearlyTotal / 12).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">Total Transactions</span>
                  <span className="font-semibold text-amber-900">{yearlyCalc.orders}</span>
                </div>
              </div>
            </Card>
          </div>
        </Card>

        {/* Detailed Earnings Breakdown Table */}
        <Card className="p-6 bg-white border-none shadow-lg">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Detailed Earnings Breakdown</h2>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Order ID</TableHead>
                  <TableHead className="font-semibold">Customer/Group</TableHead>
                  <TableHead className="font-semibold">Payment Mode</TableHead>
                  <TableHead className="font-semibold text-right">Order Amount</TableHead>
                  <TableHead className="font-semibold text-right">Commission</TableHead>
                  <TableHead className="font-semibold text-right">Net Earnings</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderEarnings.length > 0 ? (
                  orderEarnings.map((order) => {
                    const commission = order.totalAmount * 0.05; // 5% commission
                    const netEarnings = order.totalAmount - commission;
                    
                    return (
                      <TableRow key={order.orderNumber} className="hover:bg-slate-50">
                        <TableCell className="text-sm">{order.orderDate}</TableCell>
                        <TableCell>
                          <Badge className="bg-slate-100 text-slate-900 hover:bg-slate-200">
                            {order.orderNumber}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{order.meetupName}</div>
                            <div className="text-xs text-slate-500">{order.groupName}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {order.onlinePaid > 0 && (
                              <Badge className="bg-blue-100 text-blue-700 text-xs">
                                <CreditCard className="w-3 h-3 mr-1" />
                                UPI
                              </Badge>
                            )}
                            {order.cashCollected > 0 && (
                              <Badge className="bg-amber-100 text-amber-700 text-xs">
                                <Banknote className="w-3 h-3 mr-1" />
                                Cash
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          -₹{commission.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-bold text-green-700">
                          ₹{netEarnings.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          {order.remainingBalance === 0 ? (
                            <Badge className="bg-green-100 text-green-700">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Completed
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-700">
                              <Clock className="w-3 h-3 mr-1" />
                              Partial
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <div className="flex flex-col items-center gap-3">
                        <div className="bg-slate-100 size-16 rounded-full flex items-center justify-center">
                          <DollarSign className="size-8 text-slate-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 mb-1">No earnings data yet</h3>
                          <p className="text-sm text-slate-600">Transactions will appear here once orders are completed</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Auto-Update Indicator */}
        <div className="text-center pb-6">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 shadow-sm">
            <div className="relative">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
            </div>
            <span className="text-sm text-slate-700">
              Auto-updating every 3 seconds
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}