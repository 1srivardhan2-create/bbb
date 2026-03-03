import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Users, Coffee, Send, ShoppingCart, Plus, Minus, Receipt, CreditCard, Banknote, Check, Edit2 } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';
import POSMenuInterface from './POSMenuInterface';
import { saveGroupState } from '../utils/groupStateManager';
import { notifyPaymentSuccess, getUnreadCount } from '../utils/notificationManager';

interface MeetupChatBillingProps {
  user: any;
  meetupData: {
    adminName: string;
    adminId: string;
    date: string;
    time: string;
    joinCode: string;
    selectedCafe?: any;
    selectedCafes?: any[];
    members: any[];
  } | null;
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
  onNotificationUpdate?: () => void; // Add callback for notification updates
}

interface Message {
  id: string;
  type: 'user' | 'system' | 'bill' | 'payment';
  sender?: string;
  senderEmoji?: string;
  text?: string;
  timestamp: Date;
  billData?: any;
  paymentData?: any;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

// Mock menu items
const MENU_ITEMS = [
  // Beverages - Hot
  { id: 'item-1', name: 'Cappuccino', price: 180, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.5, reviews: 24 },
  { id: 'item-2', name: 'Latte', price: 200, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.8, reviews: 30 },
  { id: 'item-3', name: 'Espresso', price: 150, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.3, reviews: 18 },
  { id: 'item-4', name: 'Masala Chai', price: 100, image: 'https://images.unsplash.com/photo-1597318181136-6f7c5441c921?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.7, reviews: 42 },
  { id: 'item-5', name: 'Green Tea', price: 120, image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.4, reviews: 20 },
  
  // Beverages - Cold
  { id: 'item-6', name: 'Cold Coffee', price: 220, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.6, reviews: 35 },
  { id: 'item-7', name: 'Iced Latte', price: 240, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.5, reviews: 28 },
  { id: 'item-8', name: 'Fresh Lime Soda', price: 120, image: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.2, reviews: 15 },
  { id: 'item-9', name: 'Mango Smoothie', price: 180, image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.7, reviews: 31 },
  { id: 'item-10', name: 'Chocolate Shake', price: 200, image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.8, reviews: 40 },
  
  // Food - Veg
  { id: 'item-11', name: 'Veg Club Sandwich', price: 280, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.5, reviews: 27 },
  { id: 'item-12', name: 'Paneer Tikka Sandwich', price: 300, image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.7, reviews: 33 },
  { id: 'item-13', name: 'Pasta Alfredo', price: 320, image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.6, reviews: 29 },
  { id: 'item-14', name: 'Margherita Pizza', price: 350, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.8, reviews: 45 },
  { id: 'item-15', name: 'Caesar Salad', price: 250, image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400', category: 'Food', type: 'Salad', isVeg: true, rating: 4.3, reviews: 22 },
  { id: 'item-16', name: 'Veg Burger', price: 220, image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', category: 'Food', type: 'Burger', isVeg: true, rating: 4.4, reviews: 26 },
  { id: 'item-17', name: 'French Fries', price: 150, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', category: 'Food', type: 'Snacks', isVeg: true, rating: 4.2, reviews: 19 },
  { id: 'item-18', name: 'Cheese Nachos', price: 200, image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400', category: 'Food', type: 'Snacks', isVeg: true, rating: 4.5, reviews: 24 },
  
  // Food - Non-Veg
  { id: 'item-19', name: 'Chicken Burger', price: 280, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', category: 'Food', type: 'Burger', isVeg: false, rating: 4.7, reviews: 38 },
  { id: 'item-20', name: 'Chicken Tikka Sandwich', price: 320, image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400', category: 'Food', type: 'Main Course', isVeg: false, rating: 4.8, reviews: 41 },
  { id: 'item-21', name: 'Chicken Wings', price: 350, image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400', category: 'Food', type: 'Chicken', isVeg: false, rating: 4.6, reviews: 32 },
  { id: 'item-22', name: 'Grilled Chicken Salad', price: 300, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', category: 'Food', type: 'Salad', isVeg: false, rating: 4.5, reviews: 25 },
  { id: 'item-23', name: 'Chicken Pizza', price: 400, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', category: 'Food', type: 'Main Course', isVeg: false, rating: 4.9, reviews: 50 },
  
  // Desserts
  { id: 'item-24', name: 'Chocolate Cake', price: 180, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.7, reviews: 36 },
  { id: 'item-25', name: 'Red Velvet Cake', price: 200, image: 'https://images.unsplash.com/photo-1586985289906-406988974504?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.8, reviews: 44 },
  { id: 'item-26', name: 'Brownie with Ice Cream', price: 180, image: 'https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=400', category: 'Desserts', type: 'Dessert', isVeg: true, rating: 4.6, reviews: 30 },
  { id: 'item-27', name: 'Cheesecake', price: 220, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.9, reviews: 52 },
  { id: 'item-28', name: 'Tiramisu', price: 250, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', category: 'Desserts', type: 'Dessert', isVeg: true, rating: 4.8, reviews: 39 },
  { id: 'item-29', name: 'Ice Cream Sundae', price: 150, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', category: 'Desserts', type: 'Ice Cream', isVeg: true, rating: 4.5, reviews: 28 },
  { id: 'item-30', name: 'Waffle with Ice Cream', price: 200, image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=400', category: 'Desserts', type: 'Dessert', isVeg: true, rating: 4.7, reviews: 34 },
];

export default function MeetupChatBilling({ user, meetupData, onNavigate, onBack, onNotificationUpdate }: MeetupChatBillingProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [showOrderSection, setShowOrderSection] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [splitBill, setSplitBill] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [couponApplied, setCouponApplied] = useState(false);
  const [numberOfPeople, setNumberOfPeople] = useState(meetupData?.members.length || 1);
  const [showSplitDialog, setShowSplitDialog] = useState(false);
  const [tokenPaid, setTokenPaid] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.id === meetupData?.adminId;
  const selectedCafe = meetupData?.selectedCafe || meetupData?.selectedCafes?.[0];

  // Get storage key for this meetup
  const getStorageKey = () => {
    if (!meetupData?.joinCode) return null;
    return `meetup_chat_${meetupData.joinCode}`;
  };

  // Load saved chat data from localStorage
  useEffect(() => {
    const storageKey = getStorageKey();
    if (!storageKey || isDataLoaded) return;

    const savedData = localStorage.getItem(storageKey);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        
        // Convert timestamp strings back to Date objects
        const messagesWithDates = (parsed.messages || []).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        
        setMessages(messagesWithDates);
        setOrderItems(parsed.orderItems || []);
        setOrderConfirmed(parsed.orderConfirmed || false);
        setOrderId(parsed.orderId || '');
        setSplitBill(parsed.splitBill || false);
        setPaymentCompleted(parsed.paymentCompleted || false);
        setCouponApplied(parsed.couponApplied || false);
        setNumberOfPeople(parsed.numberOfPeople || meetupData?.members.length || 1);
        setTokenPaid(parsed.tokenPaid || false);
        setIsDataLoaded(true);
        console.log('💾 Loaded saved chat data for meetup:', meetupData.joinCode);
      } catch (error) {
        console.error('Error loading saved chat data:', error);
      }
    }
  }, [meetupData?.joinCode, isDataLoaded]);

  // Check if returning from payment with tokenPaid status
  useEffect(() => {
    if (meetupData && (meetupData as any).tokenPaid) {
      setTokenPaid(true);
      setOrderConfirmed(true);
      
      // Send confirmation message in chat
      const confirmationMessage: Message = {
        id: `token-confirmation-${Date.now()}`,
        type: 'system',
        text: `Order Confirmed.\n₹20 token received.\nPlease pay remaining amount at the café counter.`,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, confirmationMessage]);
    }
  }, [meetupData]);

  // Save chat data to localStorage whenever it changes
  useEffect(() => {
    const storageKey = getStorageKey();
    if (!storageKey || !isDataLoaded) return;

    const dataToSave = {
      messages,
      orderItems,
      orderConfirmed,
      orderId,
      splitBill,
      paymentCompleted,
      couponApplied,
      numberOfPeople,
      tokenPaid,
      lastUpdated: new Date().toISOString(),
    };

    localStorage.setItem(storageKey, JSON.stringify(dataToSave));
  }, [messages, orderItems, orderConfirmed, orderId, splitBill, paymentCompleted, couponApplied, numberOfPeople, tokenPaid, isDataLoaded]);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save meetup to Active Meetups when component loads
  useEffect(() => {
    if (!meetupData || !user) return;

    const groupId = meetupData.joinCode || `meetup-${Date.now()}`;
    
    // Save this meetup to the user's active meetups
    saveGroupState(user.id, {
      groupId: groupId,
      groupName: `${selectedCafe?.name || 'Café'} Meetup`,
      groupCode: meetupData.joinCode,
      meetupDate: meetupData.date,
      meetupTime: meetupData.time,
      cafeName: selectedCafe?.name,
      currentStage: 'chat',
      status: 'Active',
      userRole: isAdmin ? 'creator' : 'member',
      lastActive: new Date().toISOString(),
      isApproved: true,
      memberCount: meetupData.members.length,
      cafeImage: selectedCafe?.image,
      lastNavigationPage: 'meetup-chat-billing',
      navigationData: meetupData,
    });

    console.log('✅ Meetup saved to Active Meetups');
  }, [meetupData, user, selectedCafe, isAdmin]);

  // Initialize chat with welcome message (only if no saved data exists)
  useEffect(() => {
    if (!meetupData) return;

    const storageKey = getStorageKey();
    if (!storageKey) return;

    const savedData = localStorage.getItem(storageKey);
    
    // Only initialize if no saved data exists
    if (!savedData) {
      const welcomeMessage: Message = {
        id: 'welcome',
        type: 'system',
        text: `Welcome to ${meetupData.adminName}'s meetup! 🎉`,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);

      // Simulate some initial messages
      setTimeout(() => {
        const initialMessages: Message[] = [
          {
            id: 'msg-1',
            type: 'user',
            sender: meetupData.members[0].name,
            senderEmoji: meetupData.members[0].avatarEmoji,
            text: 'Hey everyone! Excited for this meetup! ☕',
            timestamp: new Date(Date.now() - 120000),
          },
          {
            id: 'msg-2',
            type: 'user',
            sender: meetupData.members[1].name,
            senderEmoji: meetupData.members[1].avatarEmoji,
            text: 'Same here! Can\'t wait! 🎉',
            timestamp: new Date(Date.now() - 60000),
          },
        ];
        setMessages(prev => [...prev, ...initialMessages]);
      }, 1000);
      
      setIsDataLoaded(true);
    }
  }, [meetupData]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      type: 'user',
      sender: user?.firstName || user?.name,
      senderEmoji: user?.avatarEmoji || '👤',
      text: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
  };

  const handleQuantityChange = (itemId: string, change: number) => {
    setOrderItems(prev => {
      const existingItem = prev.find(i => i.id === itemId);
      const menuItem = MENU_ITEMS.find(i => i.id === itemId);

      if (!menuItem) return prev;

      if (existingItem) {
        const newQuantity = existingItem.quantity + change;
        if (newQuantity <= 0) {
          return prev.filter(i => i.id !== itemId);
        }
        return prev.map(i =>
          i.id === itemId ? { ...i, quantity: newQuantity } : i
        );
      } else if (change > 0) {
        return [...prev, { ...menuItem, quantity: 1 }];
      }
      return prev;
    });
  };

  const getItemQuantity = (itemId: string) => {
    return orderItems.find(i => i.id === itemId)?.quantity || 0;
  };

  const calculateBill = () => {
    const itemTotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cgst = itemTotal * 0.025;
    const sgst = itemTotal * 0.025;
    const totalWithTax = itemTotal + cgst + sgst;
    
    // Commission coupon = 6% of total bill
    const commissionAmount = totalWithTax * 0.06;
    const finalPayable = couponApplied ? totalWithTax - commissionAmount : totalWithTax;

    return { itemTotal, cgst, sgst, totalWithTax, commissionAmount, finalPayable };
  };

  const handleConfirmOrder = () => {
    if (orderItems.length === 0) {
      toast.error('Please add items to the order');
      return;
    }

    const newOrderId = Math.floor(100000 + Math.random() * 900000).toString();
    setOrderId(newOrderId);
    setOrderConfirmed(true);
    setShowOrderSection(false);

    const itemTotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cgst = itemTotal * 0.025;
    const sgst = itemTotal * 0.025;
    const totalWithTax = itemTotal + cgst + sgst;
    const commissionAmount = totalWithTax * 0.06;

    // Add bill message to chat
    const billMessage: Message = {
      id: `bill-${Date.now()}`,
      type: 'bill',
      timestamp: new Date(),
      billData: {
        orderId: newOrderId,
        items: orderItems,
        itemTotal,
        cgst,
        sgst,
        totalWithTax,
        grandTotal: totalWithTax, // For backward compatibility
        commissionAmount,
      },
    };

    setMessages(prev => [...prev, billMessage]);
    toast.success('Order confirmed! Review bill below.');
  };

  const handlePOSConfirmOrder = (items: OrderItem[]) => {
    setOrderItems(items);
    
    const newOrderId = Math.floor(100000 + Math.random() * 900000).toString();
    setOrderId(newOrderId);
    setOrderConfirmed(true);
    setShowOrderSection(false);

    const itemTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cgst = itemTotal * 0.025;
    const sgst = itemTotal * 0.025;
    const totalWithTax = itemTotal + cgst + sgst;
    const commissionAmount = totalWithTax * 0.06;

    // Add bill message to chat
    const billMessage: Message = {
      id: `bill-${Date.now()}`,
      type: 'bill',
      timestamp: new Date(),
      billData: {
        orderId: newOrderId,
        items: items,
        itemTotal,
        cgst,
        sgst,
        totalWithTax,
        grandTotal: totalWithTax, // For backward compatibility
        commissionAmount,
      },
    };

    setMessages(prev => [...prev, billMessage]);
    toast.success('Order confirmed! Review bill below.');
  };

  const handlePaymentChoice = (method: 'cash' | 'online') => {
    if (method === 'cash') {
      setPaymentCompleted(true);
      
      const paymentMessage: Message = {
        id: `payment-${Date.now()}`,
        type: 'payment',
        timestamp: new Date(),
        paymentData: {
          method: 'cash',
          status: 'completed',
          orderId,
        },
      };

      setMessages(prev => [...prev, paymentMessage]);
      toast.success('Payment marked as Cash Done! ✅');

      // Add notification for cash payment
      const bill = calculateBill();
      const amountPaid = splitBill ? bill.grandTotal / meetupData?.members.length : bill.grandTotal;
      
      // Prepare order items for notification
      const orderItemsForNotification = orderItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price * item.quantity
      }));
      
      notifyPaymentSuccess({
        amount: amountPaid,
        transactionId: orderId,
        paymentMethod: 'Cash',
        groupName: `${selectedCafe?.name || 'Café'} Meetup`,
        cafeName: selectedCafe?.name,
        orderNumber: orderId,
        orderItems: orderItemsForNotification,
      });

      // Trigger notification update in App.tsx
      if (onNotificationUpdate) {
        onNotificationUpdate();
      }
    } else {
      // Navigate to payment page
      const bill = calculateBill();
      const amountPerPerson = splitBill ? bill.grandTotal / meetupData?.members.length : bill.grandTotal;

      // Prepare order items for payment page
      const orderItemsForNotification = orderItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price * item.quantity
      }));

      onNavigate('payment-online', {
        ...meetupData,
        orderId,
        amount: amountPerPerson,
        splitBill,
        billData: calculateBill(),
        orderItems: orderItemsForNotification,
      });
    }
  };

  const handleEditOrder = () => {
    setOrderConfirmed(false);
    setShowOrderSection(true);
    setPaymentCompleted(false);
    setCouponApplied(false);
    setSplitBill(false);
    setTokenPaid(false);
    // Remove the last bill message
    setMessages(prev => prev.filter(m => m.type !== 'bill'));
    toast.info('Edit your order and confirm again');
  };

  const handleApplyCoupon = () => {
    if (couponApplied) {
      setCouponApplied(false);
      toast.info('Commission coupon removed');
    } else {
      setCouponApplied(true);
      const bill = calculateBill();
      toast.success(`Commission coupon applied! Save ₹${bill.commissionAmount.toFixed(2)}`);
    }
  };

  const handleSplitBill = () => {
    if (!isAdmin) {
      toast.error('Only admin can split the bill');
      return;
    }
    setShowSplitDialog(true);
  };

  const confirmSplitBill = () => {
    if (numberOfPeople < 1 || numberOfPeople > meetupData?.members.length) {
      toast.error(`Please enter between 1 and ${meetupData?.members.length} people`);
      return;
    }

    setSplitBill(true);
    setShowSplitDialog(false);

    const bill = calculateBill();
    const perPersonAmount = bill.finalPayable / numberOfPeople;

    // Send split bill message in chat
    const splitMessage: Message = {
      id: `split-${Date.now()}`,
      type: 'system',
      text: `Split Bill Update:\nTotal Bill: ₹${bill.finalPayable.toFixed(2)}\nNumber of People: ${numberOfPeople}\nAmount per Person: ₹${perPersonAmount.toFixed(2)}\nPlease pay your share at the counter.`,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, splitMessage]);
    toast.success(`Bill split among ${numberOfPeople} people!`);
  };

  const handleTokenPayment = () => {
    // Navigate to payment page for ₹20 token
    const bill = calculateBill();

    onNavigate('payment-online', {
      ...meetupData,
      orderId,
      amount: 20, // Only ₹20 token payment
      splitBill,
      numberOfPeople,
      billData: bill,
      isTokenPayment: true,
      remainingAmount: bill.finalPayable - 20,
      orderItems: orderItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price * item.quantity
      })),
    });
  };

  const bill = orderConfirmed ? calculateBill() : null;
  const amountPerPerson = bill && splitBill ? bill.finalPayable / numberOfPeople : bill?.finalPayable || 0;

  // Show POS Interface when ordering
  if (showOrderSection && !orderConfirmed) {
    return (
      <POSMenuInterface
        user={user}
        meetupData={meetupData}
        onBack={() => setShowOrderSection(false)}
        onConfirmOrder={handlePOSConfirmOrder}
        isAdmin={isAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Modern Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => onNavigate('home')}
              className="text-gray-700 hover:text-gray-900 transition-colors flex items-center gap-2 font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            {isAdmin && !orderConfirmed && (
              <Button
                onClick={() => setShowOrderSection(!showOrderSection)}
                className="bg-[#be9d80] text-white hover:bg-[#a88968] flex items-center gap-2 shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
                {showOrderSection ? 'Close Menu' : 'Order Food'}
              </Button>
            )}
            {!isAdmin && !orderConfirmed && (
              <Button
                onClick={() => setShowOrderSection(!showOrderSection)}
                className="bg-[#be9d80] text-white hover:bg-[#a88968] flex items-center gap-2 shadow-sm"
              >
                <Coffee className="w-4 h-4" />
                {showOrderSection ? 'Close Menu' : 'View Menu'}
              </Button>
            )}
          </div>

          {/* Meetup Info Card */}
          <div className="bg-gradient-to-br from-[#f5ebe0] to-[#e3d5ca] rounded-xl p-4 border border-[#be9d80]">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-gray-900 text-lg font-bold flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-[#be9d80]" />
                  {selectedCafe?.name || 'Café'}
                </h1>
                <p className="text-gray-700 text-sm mt-1">
                  Code: <span className="font-mono font-bold text-[#be9d80]">{meetupData?.joinCode}</span>
                </p>
              </div>
              <div className="bg-white rounded-lg px-4 py-2 shadow-sm">
                <p className="text-gray-900 text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#be9d80]" />
                  <span className="font-bold">{meetupData?.members.length}</span> members
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Menu Section */}
      {isAdmin && showOrderSection && !orderConfirmed && (
        <div className="bg-white border-b border-gray-200 shadow-lg flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
          {/* Scrollable Menu */}
          <div className="flex-1 overflow-y-auto pb-4">
            <div className="max-w-3xl mx-auto px-4 py-4 pb-32">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Coffee className="w-6 h-6 text-[#be9d80]" />
                Café Menu
              </h2>

              {/* Beverages - Hot */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">☕</span>
                  Hot Beverages
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Beverages' && item.type === 'Hot').map(item => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-3 border-2 border-orange-200 hover:border-[#be9d80] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                              🟢 VEG
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{item.type}</p>
                          <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            disabled={quantity === 0}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Beverages - Cold */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🧊</span>
                  Cold Beverages
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Beverages' && item.type === 'Cold').map(item => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3 border-2 border-blue-200 hover:border-[#be9d80] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                              🟢 VEG
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{item.type}</p>
                          <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            disabled={quantity === 0}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Food - Veg */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🥗</span>
                  Veg Food
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Food' && item.isVeg).map(item => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 border-2 border-green-200 hover:border-[#be9d80] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                              🟢 VEG
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{item.type}</p>
                          <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            disabled={quantity === 0}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Food - Non-Veg */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🍗</span>
                  Non-Veg Food
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Food' && !item.isVeg).map(item => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-3 border-2 border-red-200 hover:border-[#be9d80] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full border border-red-300 font-bold">
                              🔴 NON-VEG
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{item.type}</p>
                          <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            disabled={quantity === 0}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Desserts */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🍰</span>
                  Desserts
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Desserts').map(item => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-3 border-2 border-pink-200 hover:border-[#be9d80] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                              🟢 VEG
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{item.type}</p>
                          <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            disabled={quantity === 0}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-800 text-lg">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Fixed Order Summary at Bottom */}
          {orderItems.length > 0 && (
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t-4 border-emerald-500 shadow-2xl max-h-[180px] overflow-y-auto">
              <div className="max-w-3xl mx-auto px-4 py-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-emerald-600" />
                    Order Summary ({orderItems.length} items)
                  </h3>
                  <span className="text-lg font-bold text-emerald-600">
                    ₹{orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
                  </span>
                </div>
                
                {/* Scrollable Items List */}
                <div className="max-h-[60px] overflow-y-auto mb-3 space-y-1">
                  {orderItems.map(item => (
                    <div key={item.id} className="flex justify-between text-sm text-gray-700">
                      <span className="truncate flex-1">{item.name} x{item.quantity}</span>
                      <span className="font-medium ml-2">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleConfirmOrder}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Confirm Order • ₹{orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View-Only Menu Section (Join Users) */}
      {!isAdmin && showOrderSection && !orderConfirmed && (
        <div className="bg-white border-b border-gray-200 shadow-lg flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-4">
              {/* Info Banner */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 mb-4 border-2 border-blue-200">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">👀</span>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">View-Only Menu</h3>
                    <p className="text-sm text-gray-600">
                      You can view the menu, but only the admin can place orders for the group.
                    </p>
                  </div>
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Coffee className="w-6 h-6 text-[#be9d80]" />
                Café Menu
              </h2>

              {/* Beverages - Hot */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">☕</span>
                  Hot Beverages
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Beverages' && item.type === 'Hot').map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-3 border-2 border-orange-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                            🟢 VEG
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{item.type}</p>
                        <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Beverages - Cold */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🧊</span>
                  Cold Beverages
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Beverages' && item.type === 'Cold').map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3 border-2 border-blue-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                            🟢 VEG
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{item.type}</p>
                        <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Food - Veg */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🥗</span>
                  Veg Food
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Food' && item.isVeg).map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 border-2 border-green-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                            🟢 VEG
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{item.type}</p>
                        <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Food - Non-Veg */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🍗</span>
                  Non-Veg Food
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Food' && !item.isVeg).map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-3 border-2 border-red-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full border border-red-300 font-bold">
                            🔴 NON-VEG
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{item.type}</p>
                        <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Desserts */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="text-lg">🍰</span>
                  Desserts
                </h3>
                <div className="space-y-3">
                  {MENU_ITEMS.filter(item => item.category === 'Desserts').map(item => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-3 border-2 border-pink-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-300 font-bold">
                            🟢 VEG
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{item.type}</p>
                        <p className="text-lg font-bold text-[#be9d80] mt-1">₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div 
        ref={messagesContainerRef} 
        className="flex-1 overflow-y-auto px-4 py-4 max-w-3xl mx-auto w-full"
        style={{ 
          backgroundImage: "linear-gradient(243.359deg, rgb(139, 89, 67) 1.444%, rgb(217, 191, 157) 50.058%, rgb(139, 89, 67) 99.616%)" 
        }}
      >
        <div className="space-y-3">
          {messages.map(message => {
            if (message.type === 'system') {
              return (
                <div key={message.id} className="flex justify-center">
                  <div className="bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm">
                    {message.text}
                  </div>
                </div>
              );
            }

            if (message.type === 'bill') {
              return (
                <div key={message.id} className="flex justify-center">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-2xl p-4 max-w-md w-full shadow-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-blue-600" />
                        Bill Generated
                      </h3>
                      <span className="text-xs text-gray-500">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="bg-white rounded-xl p-3 mb-3">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">Order ID:</span>
                        <span className="font-mono font-bold text-blue-600">{message.billData.orderId}</span>
                      </div>

                      <div className="border-t border-gray-200 pt-2 space-y-1">
                        <p className="text-xs font-bold text-gray-600 mb-1">Item List:</p>
                        {message.billData.items.map((item: any) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>{item.name} x {item.quantity}</span>
                            <span>₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-gray-200 mt-2 pt-2 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>₹{message.billData.itemTotal}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>CGST (2.5%):</span>
                          <span>₹{message.billData.cgst.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>SGST (2.5%):</span>
                          <span>₹{message.billData.sgst.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t border-gray-300 pt-1 mt-1">
                          <span>Total (Including Tax):</span>
                          <span className="text-blue-600">₹{(message.billData.totalWithTax || message.billData.grandTotal).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (message.type === 'payment') {
              return (
                <div key={message.id} className="flex justify-center">
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-400 rounded-2xl p-4 max-w-md w-full shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                          <Check className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Payment Completed</h3>
                          <p className="text-sm text-gray-600">
                            Method: {message.paymentData.method === 'cash' ? 'Cash' : 'Online'}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            // Regular user message
            const isCurrentUser = message.sender === (user?.firstName || user?.name);
            return (
              <div key={message.id} className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] ${isCurrentUser ? 'bg-[#be9d80] text-white' : 'bg-white text-gray-800'} rounded-2xl px-4 py-2 shadow-sm`}>
                  {!isCurrentUser && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{message.senderEmoji}</span>
                      <span className="text-xs font-bold">{message.sender}</span>
                    </div>
                  )}
                  <p className="text-sm">{message.text}</p>
                  <span className={`text-xs ${isCurrentUser ? 'text-white/70' : 'text-gray-500'} mt-1 block`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Members Section */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-gray-700">Members ({meetupData?.members.length})</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {meetupData?.members.map(member => (
            <div key={member.id} className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1">
              <span className="text-lg">{member.avatarEmoji}</span>
              <span className="text-sm">{member.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Billing Section (shown after order confirmed) - Following exact billing structure */}
      {orderConfirmed && !tokenPaid && bill && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-t-4 border-orange-400 px-4 py-4 max-w-3xl mx-auto w-full shadow-lg">
          <h3 className="font-bold text-gray-900 mb-4 text-xl">📋 Billing Summary</h3>
          
          {/* 1. Edit Order Items Button */}
          {isAdmin && (
            <Button
              onClick={handleEditOrder}
              className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-xl flex items-center justify-center gap-2 mb-3"
            >
              <Edit2 className="w-5 h-5" />
              Edit Order Items
            </Button>
          )}

          {/* 2. Split Bill Button (Admin Only) */}
          {isAdmin && !splitBill && (
            <Button
              onClick={handleSplitBill}
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 mb-3"
            >
              <Users className="w-5 h-5" />
              Split Bill
            </Button>
          )}

          {/* Split Bill Dialog */}
          {showSplitDialog && (
            <div className="bg-white rounded-xl p-4 mb-3 border-2 border-indigo-300 shadow-md">
              <h4 className="font-bold text-gray-800 mb-2">Enter Number of People</h4>
              <input
                type="number"
                min="1"
                max={meetupData?.members.length}
                value={numberOfPeople}
                onChange={(e) => setNumberOfPeople(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg mb-3 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex gap-2">
                <Button
                  onClick={confirmSplitBill}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  Confirm
                </Button>
                <Button
                  onClick={() => setShowSplitDialog(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Show split info if already split */}
          {splitBill && (
            <div className="bg-emerald-100 border-2 border-emerald-400 rounded-xl p-3 mb-3">
              <p className="font-bold text-emerald-800 text-center">
                ✅ Bill Split Among {numberOfPeople} People
              </p>
              <p className="text-sm text-emerald-700 text-center mt-1">
                ₹{amountPerPerson.toFixed(2)} per person
              </p>
            </div>
          )}

          {/* 3-7. Item List, Subtotal, CGST, SGST, Total, Apply Coupon, Final Payable */}
          <div className="bg-white rounded-xl p-4 mb-3 border-2 border-orange-300 shadow-md">
            {/* Item List */}
            <div className="mb-3">
              <h4 className="text-sm font-bold text-gray-700 mb-2">📝 Item List</h4>
              <div className="space-y-1">
                {orderItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.name} x {item.quantity}</span>
                    <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t-2 border-gray-300 pt-3 space-y-2">
              {/* Subtotal */}
              <div className="flex justify-between text-sm">
                <span className="font-medium">Subtotal</span>
                <span className="font-bold">₹{bill.itemTotal.toFixed(2)}</span>
              </div>

              {/* CGST */}
              <div className="flex justify-between text-sm text-gray-600">
                <span>CGST (2.5%)</span>
                <span>₹{bill.cgst.toFixed(2)}</span>
              </div>

              {/* SGST */}
              <div className="flex justify-between text-sm text-gray-600">
                <span>SGST (2.5%)</span>
                <span>₹{bill.sgst.toFixed(2)}</span>
              </div>

              {/* Total (Including Tax) */}
              <div className="flex justify-between font-bold text-base border-t-2 border-gray-300 pt-2">
                <span>Total (Including Tax)</span>
                <span className="text-blue-600">₹{bill.totalWithTax.toFixed(2)}</span>
              </div>

              {/* Apply Coupon Section */}
              <div className="border-t-2 border-gray-300 pt-3">
                <Button
                  onClick={handleApplyCoupon}
                  className={`w-full ${
                    couponApplied 
                      ? 'bg-red-500 hover:bg-red-600' 
                      : 'bg-green-500 hover:bg-green-600'
                  } text-white py-2 rounded-lg flex items-center justify-center gap-2`}
                >
                  {couponApplied ? '❌ Remove' : '🎟️ Apply'} Commission Coupon (6%)
                </Button>
                
                {couponApplied && (
                  <div className="mt-2 bg-green-50 border border-green-300 rounded-lg p-2">
                    <p className="text-sm text-green-700 text-center">
                      💰 Discount: -₹{bill.commissionAmount.toFixed(2)}
                    </p>
                  </div>
                )}
              </div>

              {/* Final Payable */}
              <div className="flex justify-between font-bold text-lg border-t-2 border-orange-400 pt-3 mt-3">
                <span className="text-gray-900">Final Payable</span>
                <span className="text-orange-600">₹{bill.finalPayable.toFixed(2)}</span>
              </div>

              {splitBill && (
                <div className="bg-indigo-50 border border-indigo-300 rounded-lg p-2 mt-2">
                  <p className="text-sm text-indigo-700 text-center font-bold">
                    Per Person: ₹{amountPerPerson.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 8. Pay ₹20 Token to Confirm Button */}
          <div className="bg-white rounded-xl p-4 border-2 border-emerald-400 mb-3">
            <Button
              onClick={handleTokenPayment}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 text-lg rounded-xl flex items-center justify-center gap-3 shadow-lg"
            >
              <CreditCard className="w-6 h-6" />
              Pay ₹20 Token to Confirm Order
            </Button>
            
            <p className="text-sm text-gray-600 text-center mt-3">
              ℹ️ Remaining amount must be paid at the café counter
            </p>
            
            {splitBill ? (
              <p className="text-xs text-indigo-600 text-center mt-1 font-medium">
                Each person pays: ₹{((amountPerPerson - 20) / numberOfPeople).toFixed(2)} at counter
              </p>
            ) : (
              <p className="text-xs text-orange-600 text-center mt-1 font-medium">
                Remaining: ₹{(bill.finalPayable - 20).toFixed(2)} at counter
              </p>
            )}
          </div>
        </div>
      )}

      {/* Show confirmation after token payment */}
      {tokenPaid && (
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border-t-4 border-emerald-500 px-4 py-6 max-w-3xl mx-auto w-full shadow-lg">
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 text-xl mb-2">Order Confirmed!</h3>
            <p className="text-gray-700 mb-1">₹20 token payment received ✅</p>
            <p className="text-sm text-gray-600">
              Please pay remaining amount at the café counter
            </p>
          </div>
        </div>
      )}

      {/* Chat Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 sticky bottom-0 max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-full focus:outline-none focus:border-[#be9d80] transition-colors"
          />
          <button
            onClick={handleSendMessage}
            className="w-12 h-12 bg-[#be9d80] text-white rounded-full flex items-center justify-center hover:bg-[#a88968] transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}