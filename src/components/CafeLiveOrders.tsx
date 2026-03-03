import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Clock, AlertCircle, IndianRupee, ChevronDown, ChevronUp, CreditCard, Banknote, Users, Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { PAYMENT_STATUS } from './PaymentStatusTracker';
import { addOrderEarnings } from '../utils/cafeEarningsTracker';
import { orderAPI, paymentAPI, earningsAPI } from '../utils/api';
import EnhancedCafeOrderCard from './EnhancedCafeOrderCard';
import { safeStorage } from '../utils/safeStorage';

interface Order {
  orderNumber: string;
  meetupName: string;
  groupName: string;
  groupCode?: string;
  meetupId?: string;
  memberCount: number;
  items: Array<{ id?: string; name: string; quantity: number; emoji?: string; price: number; category?: string; description?: string }>;
  totalAmount: number;
  orderDate: string;
  orderTime: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'rejected';
  adminName: string;
  adminPhone: string;
  createdAt?: string; // Add createdAt field for sorting
  subtotal?: number; // Subtotal without GST
  cgst?: number; // CGST amount
  sgst?: number; // SGST amount
  billBreakdown?: {
    cgst?: number;
    sgst?: number;
    splitAmong?: number;
    perPerson?: number;
  };
}

interface MemberPaymentInfo {
  memberId: string;
  memberName: string;
  amount: number;
  paymentType: 'online' | 'cash';
  status: 'paid' | 'pending-cash' | 'cash-collected' | 'pending';
  paidAt?: string;
  cashCollectedAt?: string;
}

interface PaymentSummary {
  totalBill: number;
  onlinePaid: number;
  cashPending: number;
  cashCollected: number;
  remainingBalance: number;
  settlementStatus: 'partial' | 'fully-paid';
}

export default function CafeLiveOrders({ isOnline }: { isOnline: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [deletedOrders, setDeletedOrders] = useState<Order[]>([]);
  const [showDeletedOrders, setShowDeletedOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCashCollectionDialog, setShowCashCollectionDialog] = useState(false);
  const [memberPayments, setMemberPayments] = useState<MemberPaymentInfo[]>([]);
  const [cashAmounts, setCashAmounts] = useState<{ [memberId: string]: string }>({});
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Check if we're in browser environment
  const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

  // Load orders from Supabase and localStorage with real-time refresh
  useEffect(() => {
    loadOrders();
    loadDeletedOrders();
    const interval = setInterval(() => {
      loadOrders();
      setLastUpdate(new Date());
    }, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      // Try to load from Supabase first
      const response = await orderAPI.getAllOrders();
      if (response.success && response.orders) {
        const activeOrders = response.orders
          .filter((order: Order) => !['completed', 'rejected'].includes(order.status))
          .sort((a: Order, b: Order) => {
            const timeA = new Date(a.createdAt || a.orderDate).getTime();
            const timeB = new Date(b.createdAt || b.orderDate).getTime();
            return timeB - timeA; // Newest first
          });
        setOrders(activeOrders);
        console.log(`Loaded ${activeOrders.length} orders from Supabase`);
        return;
      }
    } catch (error) {
      console.error('Error loading orders from Supabase:', error);
    }
    
    // Fallback to localStorage
    if (isBrowser) {
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      const activeOrders = storedOrders
        .filter((order: Order) => !['completed', 'rejected'].includes(order.status))
        .sort((a: Order, b: Order) => {
          const timeA = new Date(a.createdAt || a.orderDate).getTime();
          const timeB = new Date(b.createdAt || b.orderDate).getTime();
          return timeB - timeA; // Newest first
        });
      setOrders(activeOrders);
    }
  };

  const loadDeletedOrders = () => {
    if (isBrowser) {
      const stored = JSON.parse(safeStorage.getItem('cafeDeletedOrders') || '[]');
      setDeletedOrders(stored);
    }
  };

  // DELETE ORDER HANDLER
  const handleDeleteOrder = (order: Order) => {
    if (!confirm(`Delete order ${order.orderNumber}?\n\nThis order will be moved to Deleted Orders and can be restored later.`)) {
      return;
    }

    // Add deleted timestamp
    const deletedOrder = {
      ...order,
      deletedAt: new Date().toISOString()
    };

    // Move to deleted orders
    if (isBrowser) {
      const storedDeleted = JSON.parse(safeStorage.getItem('cafeDeletedOrders') || '[]');
      safeStorage.setItem('cafeDeletedOrders', JSON.stringify([deletedOrder, ...storedDeleted]));

      // Remove from live orders
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      const updatedOrders = storedOrders.filter((o: Order) => o.orderNumber !== order.orderNumber);
      safeStorage.setItem('cafeOrders', JSON.stringify(updatedOrders));

      loadOrders();
      loadDeletedOrders();
      toast.success('Order moved to Deleted Orders');
    }
  };

  // RESTORE ORDER HANDLER
  const handleRestoreOrder = (order: Order) => {
    if (!confirm(`Restore order ${order.orderNumber} back to Live Orders?`)) {
      return;
    }

    if (isBrowser) {
      // Remove from deleted orders
      const storedDeleted = JSON.parse(safeStorage.getItem('cafeDeletedOrders') || '[]');
      const updatedDeleted = storedDeleted.filter((o: Order) => o.orderNumber !== order.orderNumber);
      safeStorage.setItem('cafeDeletedOrders', JSON.stringify(updatedDeleted));

      // Add back to live orders (remove deletedAt timestamp)
      const { deletedAt, ...restoredOrder } = order as any;
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      safeStorage.setItem('cafeOrders', JSON.stringify([restoredOrder, ...storedOrders]));

      loadOrders();
      loadDeletedOrders();
      toast.success('Order restored to Live Orders');
    }
  };

  const updateOrderStatus = async (orderNumber: string, newStatus: Order['status']) => {
    try {
      // Update in Supabase
      await orderAPI.updateOrderStatus(orderNumber, newStatus);
      console.log(`Order ${orderNumber} status updated to ${newStatus} in Supabase`);
    } catch (error) {
      console.error('Error updating order status in Supabase:', error);
    }
    
    // Also update in localStorage as fallback
    if (isBrowser) {
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      const updatedOrders = storedOrders.map((order: Order) =>
        order.orderNumber === orderNumber ? { ...order, status: newStatus } : order
      );
      safeStorage.setItem('cafeOrders', JSON.stringify(updatedOrders));
      loadOrders();
    }

    // Show toast notification
    const statusMessages: Record<string, string> = {
      accepted: 'Order accepted! 🎉',
      rejected: 'Order rejected',
      preparing: 'Order is being prepared 👨‍🍳',
      ready: 'Order is ready for pickup! 📦',
      completed: 'Order completed ✅',
    };
    toast.success(statusMessages[newStatus] || 'Status updated');
  };

  const handleAccept = (order: Order) => {
    updateOrderStatus(order.orderNumber, 'accepted');
  };

  const handleReject = (order: Order) => {
    if (confirm('Are you sure you want to reject this order? The admin will be notified.')) {
      updateOrderStatus(order.orderNumber, 'rejected');
    }
  };

  const handleStatusChange = (order: Order, newStatus: Order['status']) => {
    updateOrderStatus(order.orderNumber, newStatus);
  };

  // Payment Tracking Helper Functions
  const getPaymentSummary = (order: Order): PaymentSummary => {
    if (!order.groupCode) {
      return {
        totalBill: order.totalAmount,
        onlinePaid: 0, // No online payments
        cashPending: 0,
        cashCollected: 0,
        remainingBalance: order.totalAmount,
        settlementStatus: 'partial'
      };
    }

    const paymentData = PAYMENT_STATUS[order.groupCode] || {};
    const members = Object.values(paymentData) as MemberPaymentInfo[];

    // Only track cash - remove online payment tracking
    const cashPending = members
      .filter(m => m.paymentType === 'cash' && m.status === 'pending-cash')
      .reduce((sum, m) => sum + m.amount, 0);

    const cashCollected = members
      .filter(m => m.paymentType === 'cash' && m.status === 'cash-collected')
      .reduce((sum, m) => sum + m.amount, 0);

    const remainingBalance = order.totalAmount - cashCollected;
    const settlementStatus = remainingBalance <= 0 ? 'fully-paid' : 'partial';

    return {
      totalBill: order.totalAmount,
      onlinePaid: 0, // No online payments
      cashPending,
      cashCollected,
      remainingBalance: Math.max(0, remainingBalance),
      settlementStatus
    };
  };

  const getMemberPayments = (order: Order): MemberPaymentInfo[] => {
    if (!order.groupCode) return [];
    const paymentData = PAYMENT_STATUS[order.groupCode] || {};
    return Object.values(paymentData) as MemberPaymentInfo[];
  };

  const handleOpenCashCollection = (order: Order) => {
    setSelectedOrder(order);
    const members = getMemberPayments(order);
    setMemberPayments(members);
    
    // Initialize cash amounts
    const initialAmounts: { [key: string]: string } = {};
    
    if (members.length > 0) {
      // If we have member payment tracking, use it
      members
        .filter(m => m.paymentType === 'cash' && m.status === 'pending-cash')
        .forEach(m => {
          initialAmounts[m.memberId] = m.amount.toFixed(2);
        });
    } else {
      // If no member tracking, use full order amount with a default key
      initialAmounts['full-order'] = order.totalAmount.toFixed(2);
    }
    
    setCashAmounts(initialAmounts);
    setShowCashCollectionDialog(true);
  };

  const handleMarkCashCollected = () => {
    if (!selectedOrder) return;

    let totalCollected = 0;
    let updatedCount = 0;

    // SCENARIO 1: Member-based payment tracking exists
    if (selectedOrder.groupCode && PAYMENT_STATUS[selectedOrder.groupCode]) {
      const paymentData = PAYMENT_STATUS[selectedOrder.groupCode];
      
      // Update each member's cash collection status
      Object.keys(cashAmounts).forEach(memberId => {
        const amount = parseFloat(cashAmounts[memberId] || '0');
        if (amount > 0 && paymentData[memberId]) {
          paymentData[memberId].status = 'cash-collected';
          paymentData[memberId].cashCollectedAt = new Date().toISOString();
          totalCollected += amount;
          updatedCount++;
        }
      });
    } 
    // SCENARIO 2: Simple full-order cash collection (NO member tracking)
    else {
      // Collect full order amount as cash
      totalCollected = selectedOrder.totalAmount;
      updatedCount = 1;
      
      console.log('✅ CASH COLLECTION:', {
        orderNumber: selectedOrder.orderNumber,
        totalAmount: selectedOrder.totalAmount,
        cashCollected: totalCollected,
        timestamp: new Date().toISOString()
      });
    }

    // ✅ CRITICAL: Validate we have a real amount
    if (totalCollected <= 0) {
      toast.error('❌ Error: Cannot collect ₹0. Please enter valid amount.');
      return;
    }

    // ✅ IMMEDIATELY ADD COLLECTED CASH TO EARNINGS
    console.log('💰 Adding to earnings:', {
      orderNumber: selectedOrder.orderNumber,
      cashAmount: totalCollected,
      totalBill: selectedOrder.totalAmount
    });

    addOrderEarnings(
      selectedOrder.orderNumber,
      selectedOrder.totalAmount, // Total bill
      0, // No online payments
      totalCollected // Cash collected
    );

    // Mark order as completed and remove from pending
    updateOrderStatus(selectedOrder.orderNumber, 'completed');
    
    // Store completion timestamp
    if (isBrowser) {
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      const updatedOrders = storedOrders.map((o: Order) =>
        o.orderNumber === selectedOrder.orderNumber 
          ? { 
              ...o, 
              completedAt: new Date().toISOString(), 
              status: 'completed',
              paymentStatus: 'PAID',
              cashCollected: totalCollected,
              cashPending: 0,
              paidAt: new Date().toISOString()
            } 
          : o
      );
      safeStorage.setItem('cafeOrders', JSON.stringify(updatedOrders));
    }

    toast.success(`✅ Cash Collected: ₹${totalCollected.toFixed(2)}`, {
      description: `Order #${selectedOrder.orderNumber} completed and added to earnings.`,
      duration: 5000,
    });
    
    setShowCashCollectionDialog(false);
    setSelectedOrder(null);
    setCashAmounts({});
    loadOrders();
  };

  const handleCashAmountChange = (memberId: string, value: string) => {
    // Allow only numbers and decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      setCashAmounts(prev => ({
        ...prev,
        [memberId]: value
      }));
    }
  };

  // ✅ DONE BUTTON HANDLER - Complete order and update earnings
  const handleCompleteOrder = (order: Order) => {
    const summary = getPaymentSummary(order);
    
    // Validate that order is fully paid
    if (summary.remainingBalance > 0) {
      toast.error('Cannot complete order - payment not fully received!');
      return;
    }

    // Confirm with user
    if (!confirm(`Complete order ${order.orderNumber}?\n\nThis will:\n✅ Move order to History\n✅ Update Today's Earnings\n✅ Lock the order (no further changes)`)) {
      return;
    }

    // Add to today's earnings
    addOrderEarnings(
      order.orderNumber,
      summary.totalBill,
      summary.onlinePaid,
      summary.cashCollected
    );

    // Mark order as completed
    updateOrderStatus(order.orderNumber, 'completed');

    // Store completion timestamp
    if (isBrowser) {
      const storedOrders = JSON.parse(safeStorage.getItem('cafeOrders') || '[]');
      const updatedOrders = storedOrders.map((o: Order) =>
        o.orderNumber === order.orderNumber 
          ? { ...o, completedAt: new Date().toISOString() } 
          : o
      );
      safeStorage.setItem('cafeOrders', JSON.stringify(updatedOrders));
    }

    // Show success message
    toast.success('✅ Order Completed & Earnings Updated Successfully', {
      description: `Total: ₹${summary.totalBill} | Online: ₹${summary.onlinePaid} | Cash: ₹${summary.cashCollected}`,
      duration: 5000,
    });
  };

  if (!isOnline) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="bg-slate-200 size-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="size-10 text-slate-400" />
          </div>
          <h3 className="text-slate-900 mb-2">You're Offline</h3>
          <p className="text-slate-600 text-sm">
            Turn on online status to receive new orders
          </p>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="bg-green-100 size-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="size-10 text-green-600" />
          </div>
          <h3 className="text-slate-900 mb-2">All Caught Up!</h3>
          <p className="text-slate-600 text-sm">
            No active orders at the moment
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 max-w-4xl mx-auto">
      {/* Real-time Auto-Update Indicator */}
      <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg px-4 py-3 mb-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
          </div>
          <div>
            <p className="text-[13px] text-green-900 font-bold">
              🔄 Live Orders - Auto-Refreshing
            </p>
            <p className="text-[11px] text-green-700">
              Updates every 3 seconds • Last update: {lastUpdate.toLocaleTimeString('en-IN')}
            </p>
          </div>
        </div>
        <Badge className="bg-green-600 text-white text-[11px]">
          {orders.length} Active
        </Badge>
      </div>

      {/* Toggle Button for Deleted Orders */}
      {deletedOrders.length > 0 && (
        <Button
          variant="outline"
          onClick={() => setShowDeletedOrders(!showDeletedOrders)}
          className="w-full border-2 border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 px-4 py-3 rounded-lg text-[14px] font-bold flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            <span>{showDeletedOrders ? 'Hide' : 'View'} Deleted Orders</span>
          </div>
          <Badge className="bg-red-500 text-white">
            {deletedOrders.length}
          </Badge>
        </Button>
      )}

      {/* Deleted Orders Section */}
      {showDeletedOrders && deletedOrders.length > 0 && (
        <div className="space-y-4 border-2 border-red-200 rounded-xl p-4 bg-red-50/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[18px] font-bold text-red-800 flex items-center gap-2">
              <XCircle className="w-6 h-6" />
              Deleted Orders
            </h3>
            <Badge className="bg-red-600 text-white text-[12px]">
              {deletedOrders.length} orders
            </Badge>
          </div>

          {deletedOrders.map((order) => {
            const summary = getPaymentSummary(order);
            const members = getMemberPayments(order);
            
            return (
              <Card key={order.orderNumber} className="p-4 border-2 border-red-300 bg-white">
                <div className="space-y-3">
                  {/* Order Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[16px] font-bold text-neutral-900">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-[13px] text-neutral-600">
                        {order.groupName} • {order.orderDate}
                      </p>
                    </div>
                    <Badge className="bg-red-100 text-red-700 border border-red-300">
                      Deleted
                    </Badge>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-[14px]">
                      <span className="text-neutral-600">Total Amount:</span>
                      <span className="font-bold text-neutral-900">₹{order.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-neutral-600">Items:</span>
                      <span className="text-neutral-700">{order.items.length} items</span>
                    </div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-neutral-600">Deleted At:</span>
                      <span className="text-neutral-700">
                        {new Date((order as any).deletedAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Restore Button */}
                  <Button
                    className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-[13px] font-bold"
                    onClick={() => handleRestoreOrder(order)}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Restore to Live Orders
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Live Orders */}
      {orders.map((order) => {
        const summary = getPaymentSummary(order);
        const members = getMemberPayments(order);
        const hasCashPending = summary.cashPending > 0;
        const hasPaymentTracking = order.groupCode && Object.keys(PAYMENT_STATUS[order.groupCode] || {}).length > 0;
        
        return (
        <EnhancedCafeOrderCard key={order.orderNumber} order={order} summary={summary} members={members} hasCashPending={hasCashPending} hasPaymentTracking={hasPaymentTracking} handleOpenCashCollection={handleOpenCashCollection} handleCompleteOrder={handleCompleteOrder} handleStatusChange={handleStatusChange} handleAccept={handleAccept} handleReject={handleReject} handleDeleteOrder={handleDeleteOrder} />
        );
      })}
      
      {/* Cash Collection Dialog */}
      {showCashCollectionDialog && selectedOrder && (
        <Dialog open={showCashCollectionDialog} onOpenChange={setShowCashCollectionDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Mark Cash as Collected</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-[12px] text-blue-900">
                  <span className="font-bold">Order ID:</span> {selectedOrder.orderNumber}
                  <br />
                  <span className="font-bold">Group:</span> {selectedOrder.groupName}
                  <br />
                  <span className="font-bold">Total Amount:</span> ₹{selectedOrder.totalAmount.toFixed(2)}
                </p>
              </div>

              <div className="space-y-3">
                {memberPayments.length > 0 ? (
                  // Show member-based payment collection
                  memberPayments
                    .filter(m => m.paymentType === 'cash' && m.status === 'pending-cash')
                    .map((member) => (
                      <div key={member.memberId} className="border border-slate-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-[14px] text-neutral-950 font-medium">
                              {member.memberName}
                            </p>
                            <p className="text-[12px] text-neutral-600">
                              Expected: ₹{member.amount.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div>
                          <label className="text-[12px] text-neutral-600 mb-1 block">
                            Amount Collected (₹)
                          </label>
                          <input
                            type="text"
                            value={cashAmounts[member.memberId] || ''}
                            onChange={(e) => handleCashAmountChange(member.memberId, e.target.value)}
                            placeholder="0.00"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#8b5943]"
                          />
                        </div>
                      </div>
                    ))
                ) : (
                  // Show full order cash collection
                  <div className="border-2 border-amber-300 bg-amber-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-amber-600 p-2 rounded-full">
                        <Banknote className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-[14px] font-bold text-amber-900">
                          Full Order Cash Payment
                        </p>
                        <p className="text-[12px] text-amber-700">
                          Collect total bill amount
                        </p>
                      </div>
                    </div>
                    <div className="bg-white border border-amber-300 rounded-lg p-3">
                      <label className="text-[12px] text-neutral-600 mb-1 block">
                        Cash Amount to Collect (₹)
                      </label>
                      <input
                        type="text"
                        value={cashAmounts['full-order'] || ''}
                        onChange={(e) => handleCashAmountChange('full-order', e.target.value)}
                        placeholder="0.00"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-[16px] font-bold focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                      <p className="text-[11px] text-amber-700 mt-2">
                        ✓ Default: ₹{selectedOrder.totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowCashCollectionDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleMarkCashCollected}
                  className="flex-1 bg-[#8b5943] hover:bg-[#8b5943]/90 text-white"
                  disabled={Object.keys(cashAmounts).length === 0}
                >
                  Confirm Collection
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}