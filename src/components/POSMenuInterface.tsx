import { useState } from 'react';
import { ArrowLeft, Search, ShoppingCart, Plus, Minus, X, Check } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

interface POSMenuInterfaceProps {
  user: any;
  meetupData: any;
  onBack: () => void;
  onConfirmOrder: (items: OrderItem[]) => void;
  isAdmin: boolean;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
  type: string;
}

interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  type: string;
  isVeg: boolean;
}

// Mock menu items
const MENU_ITEMS: MenuItem[] = [
  // Beverages - Hot
  { id: 'item-1', name: 'Cappuccino', price: 180, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400', category: 'Beverages', type: 'Hot', isVeg: true },
  { id: 'item-2', name: 'Latte', price: 200, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Hot', isVeg: true },
  { id: 'item-3', name: 'Espresso', price: 150, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400', category: 'Beverages', type: 'Hot', isVeg: true },
  { id: 'item-4', name: 'Masala Chai', price: 100, image: 'https://images.unsplash.com/photo-1597318181136-6f7c5441c921?w=400', category: 'Beverages', type: 'Hot', isVeg: true },
  { id: 'item-5', name: 'Green Tea', price: 120, image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', category: 'Beverages', type: 'Hot', isVeg: true },
  
  // Beverages - Cold
  { id: 'item-6', name: 'Cold Coffee', price: 220, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true },
  { id: 'item-7', name: 'Iced Latte', price: 240, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true },
  { id: 'item-8', name: 'Fresh Lime Soda', price: 120, image: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=400', category: 'Beverages', type: 'Cold', isVeg: true },
  { id: 'item-9', name: 'Mango Smoothie', price: 180, image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400', category: 'Beverages', type: 'Cold', isVeg: true },
  { id: 'item-10', name: 'Chocolate Shake', price: 200, image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400', category: 'Beverages', type: 'Cold', isVeg: true },
  
  // Food - Veg
  { id: 'item-11', name: 'Veg Club Sandwich', price: 280, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Sandwich', isVeg: true },
  { id: 'item-12', name: 'Paneer Tikka Sandwich', price: 300, image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400', category: 'Food', type: 'Sandwich', isVeg: true },
  { id: 'item-13', name: 'Pasta Alfredo', price: 320, image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400', category: 'Food', type: 'Pasta', isVeg: true },
  { id: 'item-14', name: 'Margherita Pizza', price: 350, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', category: 'Pizza', type: 'Veg Pizza', isVeg: true },
  { id: 'item-16', name: 'Veg Burger', price: 220, image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', category: 'Food', type: 'Burger', isVeg: true },
  { id: 'item-17', name: 'French Fries', price: 150, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', category: 'Food', type: 'Snacks', isVeg: true },
  { id: 'item-18', name: 'Cheese Nachos', price: 200, image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400', category: 'Food', type: 'Snacks', isVeg: true },
  
  // Food - Non-Veg
  { id: 'item-19', name: 'Chicken Burger', price: 280, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', category: 'Food', type: 'Burger', isVeg: false },
  { id: 'item-20', name: 'Chicken Tikka Sandwich', price: 320, image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400', category: 'Food', type: 'Sandwich', isVeg: false },
  { id: 'item-21', name: 'Chicken Wings', price: 350, image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400', category: 'Food', type: 'Chicken', isVeg: false },
  { id: 'item-23', name: 'Chicken Pizza', price: 400, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', category: 'Pizza', type: 'Non-Veg Pizza', isVeg: false },
  
  // Desserts
  { id: 'item-24', name: 'Chocolate Cake', price: 180, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', category: 'Desserts', type: 'Cake', isVeg: true },
  { id: 'item-25', name: 'Red Velvet Cake', price: 200, image: 'https://images.unsplash.com/photo-1586985289906-406988974504?w=400', category: 'Desserts', type: 'Cake', isVeg: true },
  { id: 'item-26', name: 'Brownie with Ice Cream', price: 180, image: 'https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=400', category: 'Desserts', type: 'Dessert', isVeg: true },
  { id: 'item-27', name: 'Cheesecake', price: 220, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400', category: 'Desserts', type: 'Cake', isVeg: true },
  { id: 'item-28', name: 'Tiramisu', price: 250, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', category: 'Desserts', type: 'Dessert', isVeg: true },
  { id: 'item-29', name: 'Ice Cream Sundae', price: 150, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', category: 'Desserts', type: 'Ice Cream', isVeg: true },
  { id: 'item-30', name: 'Waffle with Ice Cream', price: 200, image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=400', category: 'Desserts', type: 'Dessert', isVeg: true },
];

const CATEGORIES = ['Show All', 'Beverages', 'Food', 'Pizza', 'Desserts'];

export default function POSMenuInterface({ user, meetupData, onBack, onConfirmOrder, isAdmin }: POSMenuInterfaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Show All');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);

  // Filter menu items based on search and category
  const filteredItems = MENU_ITEMS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Show All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Handle adding item to order
  const handleAddItem = (item: MenuItem) => {
    if (!isAdmin) {
      toast.error('Only admin can add items');
      return;
    }

    const existingItem = orderItems.find(i => i.id === item.id);
    if (existingItem) {
      setOrderItems(orderItems.map(i =>
        i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setOrderItems([...orderItems, { ...item, quantity: 1 }]);
    }
    toast.success(`${item.name} added to order`);
  };

  // Handle quantity change
  const handleQuantityChange = (itemId: string, change: number) => {
    setOrderItems(orderItems.map(item => {
      if (item.id === itemId) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  // Handle remove item
  const handleRemoveItem = (itemId: string) => {
    setOrderItems(orderItems.filter(item => item.id !== itemId));
    toast.info('Item removed from order');
  };

  // Calculate totals
  const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cgst = subtotal * 0.025;
  const sgst = subtotal * 0.025;
  const total = subtotal + cgst + sgst;

  // Handle confirm order
  const handleConfirmOrder = () => {
    if (orderItems.length === 0) {
      toast.error('Please add items to your order');
      return;
    }

    setIsConfirming(true);
    setTimeout(() => {
      onConfirmOrder(orderItems);
      toast.success('Order confirmed and sent to café!');
      setIsConfirming(false);
    }, 1000);
  };

  const getItemQuantityInOrder = (itemId: string) => {
    return orderItems.find(i => i.id === itemId)?.quantity || 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back</span>
            </button>
            <h1 className="text-xl font-bold text-gray-800">Point of Sale (POS)</h1>
            <div className="w-20" />
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search in products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#be9d80] focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full">
        {/* Left Side - Menu */}
        <div className="flex-1 p-4 overflow-y-auto">
          {/* Category Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors font-medium ${
                  selectedCategory === category
                    ? 'bg-[#ff6b35] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredItems.map(item => {
              const quantityInOrder = getItemQuantityInOrder(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => handleAddItem(item)}
                  className={`bg-white rounded-xl p-3 cursor-pointer transition-all hover:shadow-lg border-2 relative ${
                    quantityInOrder > 0 ? 'border-[#ff6b35]' : 'border-gray-200 hover:border-[#be9d80]'
                  }`}
                >
                  {/* Quantity Badge */}
                  {quantityInOrder > 0 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#ff6b35] text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg z-10">
                      {quantityInOrder}
                    </div>
                  )}

                  {/* Item Image */}
                  <div className="w-full h-32 mb-2 rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Item Info */}
                  <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">{item.name}</h3>
                  <p className="text-[#ff6b35] font-bold text-base">₹{item.price}</p>
                </div>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No items found matching your search</p>
            </div>
          )}
        </div>

        {/* Right Side - Order Summary */}
        <div className="lg:w-96 bg-white border-l border-gray-200 flex flex-col shadow-xl">
          {/* Order Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-gray-800">Order #{Math.floor(100 + Math.random() * 900)}</h2>
              {orderItems.length > 0 && (
                <span className="bg-[#ff6b35] text-white px-3 py-1 rounded-full text-sm font-medium">
                  {orderItems.length} items
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600">
              {meetupData?.selectedCafe?.name || 'Café Order'}
            </p>
          </div>

          {/* Order Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {orderItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">No items added yet</p>
                <p className="text-sm text-gray-400 mt-1">Select items from the menu</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orderItems.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                        <p className="text-[#ff6b35] font-bold text-sm">
                          ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-red-500 hover:text-red-700 transition-colors ml-2"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between bg-white rounded-lg p-2">
                      <button
                        onClick={() => handleQuantityChange(item.id, -1)}
                        className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold text-gray-800 text-lg">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.id, 1)}
                        className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center hover:bg-green-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary & Actions */}
          {orderItems.length > 0 && (
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              {/* Totals */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sub total:</span>
                  <span className="font-medium text-gray-800">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">CGST (2.5%):</span>
                  <span className="font-medium text-gray-800">₹{cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">SGST (2.5%):</span>
                  <span className="font-medium text-gray-800">₹{sgst.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-300 pt-2 flex justify-between">
                  <span className="font-bold text-gray-800">Total:</span>
                  <span className="font-bold text-xl text-[#ff6b35]">₹{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Confirm Button */}
              <Button
                onClick={handleConfirmOrder}
                disabled={isConfirming || !isAdmin}
                className="w-full bg-[#ff6b35] hover:bg-[#e55a2b] text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConfirming ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Confirm Order
                  </>
                )}
              </Button>

              {!isAdmin && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Only admin can confirm orders
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}