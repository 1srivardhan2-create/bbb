// Mock cafes data - Like Swiggy/Zomato
export interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: 'Beverages' | 'Food' | 'Desserts';
  type: string;
  isVeg: boolean;
  rating: number;
  reviews: number;
  description?: string;
}

export interface Cafe {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviews: number;
  cuisine: string;
  deliveryTime: string;
  priceForTwo: number;
  location: string;
  distance: string;
  isOpen: boolean;
  tags: string[];
  menu: MenuItem[];
  photos?: string[]; // Cafe ambiance photos uploaded by owner
}

export const CAFES: Cafe[] = [
  {
    id: 'cafe-1',
    name: 'The Coffee House',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800',
    rating: 4.5,
    reviews: 1200,
    cuisine: 'Cafe, Beverages, Desserts',
    deliveryTime: '25-30 mins',
    priceForTwo: 400,
    location: 'Koramangala, Bangalore',
    distance: '2.5 km',
    isOpen: true,
    tags: ['Coffee', 'Fast Food', 'Desserts', 'Italian'],
    photos: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600',
      'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=600',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600',
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600',
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600',
      'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=600',
    ],
    menu: [
      // Beverages - Hot
      { id: 'item-1', name: 'Cappuccino', price: 180, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.5, reviews: 24, description: 'Classic cappuccino with steamed milk and foam' },
      { id: 'item-2', name: 'Latte', price: 200, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.8, reviews: 30, description: 'Smooth latte with espresso and steamed milk' },
      { id: 'item-3', name: 'Espresso', price: 150, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.3, reviews: 18, description: 'Strong espresso shot' },
      { id: 'item-4', name: 'Masala Chai', price: 100, image: 'https://images.unsplash.com/photo-1597318181136-6f7c5441c921?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.7, reviews: 42, description: 'Traditional Indian spiced tea' },
      
      // Beverages - Cold
      { id: 'item-6', name: 'Cold Coffee', price: 220, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.6, reviews: 35, description: 'Refreshing cold coffee' },
      { id: 'item-7', name: 'Iced Latte', price: 240, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.5, reviews: 28, description: 'Chilled latte with ice' },
      
      // Food
      { id: 'item-11', name: 'Veg Club Sandwich', price: 280, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.5, reviews: 27, description: 'Triple layer sandwich with fresh veggies' },
      { id: 'item-14', name: 'Margherita Pizza', price: 350, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.8, reviews: 45, description: 'Classic pizza with cheese and basil' },
      
      // Desserts
      { id: 'item-24', name: 'Chocolate Cake', price: 180, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.7, reviews: 36, description: 'Rich chocolate cake slice' },
      { id: 'item-27', name: 'Cheesecake', price: 220, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.9, reviews: 52, description: 'Creamy New York style cheesecake' },
    ],
  },
  {
    id: 'cafe-2',
    name: 'Starbucks Coffee',
    image: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=800',
    rating: 4.3,
    reviews: 2500,
    cuisine: 'Cafe, Beverages, Bakery',
    deliveryTime: '20-25 mins',
    priceForTwo: 600,
    location: 'MG Road, Bangalore',
    distance: '3.2 km',
    isOpen: true,
    tags: ['Coffee', 'Bakery', 'Premium'],
    photos: [
      'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=600',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600',
      'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=600',
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600',
      'https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=600',
      'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=600',
    ],
    menu: [
      { id: 'item-1', name: 'Caramel Macchiato', price: 280, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.7, reviews: 45, description: 'Espresso with vanilla syrup and caramel drizzle' },
      { id: 'item-2', name: 'Java Chip Frappuccino', price: 320, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.9, reviews: 78, description: 'Mocha sauce and frappuccino chips blended with coffee' },
      { id: 'item-3', name: 'Green Tea Latte', price: 240, image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.5, reviews: 32, description: 'Smooth green tea with steamed milk' },
      { id: 'item-11', name: 'Chicken Pesto Sandwich', price: 380, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Main Course', isVeg: false, rating: 4.6, reviews: 41, description: 'Grilled chicken with pesto sauce' },
      { id: 'item-24', name: 'Blueberry Muffin', price: 180, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', category: 'Desserts', type: 'Bakery', isVeg: true, rating: 4.4, reviews: 29, description: 'Freshly baked blueberry muffin' },
    ],
  },
  {
    id: 'cafe-3',
    name: 'Cafe Coffee Day',
    image: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=800',
    rating: 4.0,
    reviews: 3200,
    cuisine: 'Cafe, Snacks, Beverages',
    deliveryTime: '30-35 mins',
    priceForTwo: 350,
    location: 'Indiranagar, Bangalore',
    distance: '1.8 km',
    isOpen: true,
    tags: ['Coffee', 'Snacks', 'Budget Friendly'],
    photos: [
      'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=600',
      'https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?w=600',
      'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=600',
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600',
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
    ],
    menu: [
      { id: 'item-1', name: 'Cafe Latte', price: 150, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.2, reviews: 56, description: 'Classic cafe latte' },
      { id: 'item-2', name: 'Cold Brew', price: 200, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.4, reviews: 38, description: 'Smooth cold brew coffee' },
      { id: 'item-17', name: 'French Fries', price: 120, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', category: 'Food', type: 'Snacks', isVeg: true, rating: 4.1, reviews: 42, description: 'Crispy golden fries' },
      { id: 'item-16', name: 'Veg Burger', price: 180, image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', category: 'Food', type: 'Burger', isVeg: true, rating: 4.0, reviews: 35, description: 'Classic veg burger' },
      { id: 'item-26', name: 'Brownie', price: 120, image: 'https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=400', category: 'Desserts', type: 'Dessert', isVeg: true, rating: 4.3, reviews: 28, description: 'Warm chocolate brownie' },
    ],
  },
  {
    id: 'cafe-4',
    name: 'Blue Tokai Coffee',
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800',
    rating: 4.7,
    reviews: 850,
    cuisine: 'Specialty Coffee, Cafe',
    deliveryTime: '25-30 mins',
    priceForTwo: 500,
    location: 'HSR Layout, Bangalore',
    distance: '4.1 km',
    isOpen: true,
    tags: ['Specialty Coffee', 'Premium', 'Artisan'],
    photos: [
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600',
      'https://images.unsplash.com/photo-1525610553991-2bede1a236e2?w=600',
      'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600',
      'https://images.unsplash.com/photo-1493857671505-72967e2e2760?w=600',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600',
      'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600',
    ],
    menu: [
      { id: 'item-1', name: 'Pour Over Coffee', price: 250, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.8, reviews: 34, description: 'Hand-brewed specialty coffee' },
      { id: 'item-2', name: 'Flat White', price: 220, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.7, reviews: 42, description: 'Velvety smooth flat white' },
      { id: 'item-13', name: 'Avocado Toast', price: 280, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.6, reviews: 29, description: 'Fresh avocado on sourdough' },
      { id: 'item-25', name: 'Carrot Cake', price: 200, image: 'https://images.unsplash.com/photo-1586985289906-406988974504?w=400', category: 'Desserts', type: 'Cake', isVeg: true, rating: 4.8, reviews: 31, description: 'Moist carrot cake with cream cheese frosting' },
    ],
  },
  {
    id: 'cafe-5',
    name: 'Third Wave Coffee',
    image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800',
    rating: 4.6,
    reviews: 1100,
    cuisine: 'Coffee, Breakfast, Brunch',
    deliveryTime: '20-25 mins',
    priceForTwo: 550,
    location: 'Jayanagar, Bangalore',
    distance: '3.5 km',
    isOpen: true,
    tags: ['Coffee', 'Brunch', 'Artisan'],
    photos: [
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600',
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600',
      'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=600',
      'https://images.unsplash.com/photo-1516646085441-e1719f13aa3e?w=600',
      'https://images.unsplash.com/photo-1524638067-feba7e8ed70f?w=600',
      'https://images.unsplash.com/photo-1517638083100-3f5eb3055a8d?w=600',
    ],
    menu: [
      { id: 'item-1', name: 'Cortado', price: 180, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.7, reviews: 28, description: 'Equal parts espresso and steamed milk' },
      { id: 'item-2', name: 'Affogato', price: 220, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', category: 'Beverages', type: 'Cold', isVeg: true, rating: 4.9, reviews: 45, description: 'Espresso shot over vanilla ice cream' },
      { id: 'item-12', name: 'Eggs Benedict', price: 320, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', category: 'Food', type: 'Main Course', isVeg: false, rating: 4.8, reviews: 36, description: 'Poached eggs with hollandaise sauce' },
      { id: 'item-28', name: 'Tiramisu', price: 280, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', category: 'Desserts', type: 'Dessert', isVeg: true, rating: 4.9, reviews: 52, description: 'Classic Italian tiramisu' },
    ],
  },
  {
    id: 'cafe-6',
    name: 'Indian Coffee House',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800',
    rating: 4.2,
    reviews: 2800,
    cuisine: 'South Indian, Coffee, Snacks',
    deliveryTime: '30-35 mins',
    priceForTwo: 250,
    location: 'Church Street, Bangalore',
    distance: '2.8 km',
    isOpen: true,
    tags: ['South Indian', 'Coffee', 'Heritage', 'Budget Friendly'],
    photos: [
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600',
      'https://images.unsplash.com/photo-1481833761820-0509d3217039?w=600',
      'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=600',
      'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=600',
      'https://images.unsplash.com/photo-1554679665-f5537f187268?w=600',
      'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=600',
    ],
    menu: [
      { id: 'item-1', name: 'Filter Coffee', price: 60, image: 'https://images.unsplash.com/photo-1597318181136-6f7c5441c921?w=400', category: 'Beverages', type: 'Hot', isVeg: true, rating: 4.8, reviews: 152, description: 'Traditional South Indian filter coffee' },
      { id: 'item-2', name: 'Masala Dosa', price: 120, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.6, reviews: 98, description: 'Crispy dosa with potato masala' },
      { id: 'item-3', name: 'Vada', price: 80, image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400', category: 'Food', type: 'Snacks', isVeg: true, rating: 4.4, reviews: 67, description: 'Crispy medu vada' },
      { id: 'item-4', name: 'Idli Sambar', price: 100, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400', category: 'Food', type: 'Main Course', isVeg: true, rating: 4.5, reviews: 89, description: 'Soft idlis with sambar and chutney' },
    ],
  },
];

export function getCafeById(cafeId: string): Cafe | undefined {
  return CAFES.find(cafe => cafe.id === cafeId);
}

export function getMenuItemById(cafeId: string, itemId: string): MenuItem | undefined {
  const cafe = getCafeById(cafeId);
  return cafe?.menu.find(item => item.id === itemId);
}