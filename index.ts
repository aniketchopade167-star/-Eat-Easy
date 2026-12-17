export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  cardColor: string;
  isOpen: boolean;
  offer?: string;
  tags: string[];
  address: string;
};

export type FoodItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  category: string;
  isVeg: boolean;
  isBestseller: boolean;
  isAvailable: boolean;
  cardColor: string;
  prepTime: string;
};

export const CATEGORIES: Category[] = [
  { id: 'c1', name: 'Breakfast', icon: 'sun', color: '#FF9500' },
  { id: 'c2', name: 'Snacks', icon: 'coffee', color: '#FF2D55' },
  { id: 'c3', name: 'Thali', icon: 'grid', color: '#34C759' },
  { id: 'c4', name: 'Main Course', icon: 'layers', color: '#5856D6' },
  { id: 'c5', name: 'Desserts', icon: 'heart', color: '#FF6B6B' },
  { id: 'c6', name: 'Drinks', icon: 'droplet', color: '#007AFF' },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'r1',
    name: 'Misal Pav House',
    cuisine: 'Maharashtrian · Street Food',
    rating: 4.6,
    reviewCount: 1240,
    deliveryTime: '25-35 min',
    deliveryFee: 20,
    minOrder: 100,
    cardColor: '#FF6B00',
    isOpen: true,
    offer: '20% OFF above ₹299',
    tags: ['Bestseller', 'Spicy', 'Pure Veg'],
    address: 'FC Road, Shivajinagar, Pune',
  },
  {
    id: 'r2',
    name: 'Aaswad Restaurant',
    cuisine: 'Maharashtrian Thali · Traditional',
    rating: 4.5,
    reviewCount: 890,
    deliveryTime: '30-40 min',
    deliveryFee: 30,
    minOrder: 150,
    cardColor: '#8B4513',
    isOpen: true,
    offer: 'Free dessert above ₹499',
    tags: ['Thali', 'Pure Veg', 'Family Style'],
    address: 'Sadashiv Peth, Pune',
  },
  {
    id: 'r3',
    name: 'Shree Krishna Tiffin',
    cuisine: 'Maharashtrian Veg · Home Style',
    rating: 4.4,
    reviewCount: 670,
    deliveryTime: '20-30 min',
    deliveryFee: 0,
    minOrder: 80,
    cardColor: '#2E8B57',
    isOpen: true,
    tags: ['Free Delivery', 'Pure Veg', 'Healthy'],
    address: 'Narayan Peth, Pune',
  },
  {
    id: 'r4',
    name: 'Vada Pav King',
    cuisine: 'Mumbai Street Food · Fast Food',
    rating: 4.3,
    reviewCount: 1580,
    deliveryTime: '15-25 min',
    deliveryFee: 15,
    minOrder: 60,
    cardColor: '#DAA520',
    isOpen: true,
    offer: 'Buy 2 Get 1 Free',
    tags: ['Fast Delivery', 'Street Food', 'Veg'],
    address: 'JM Road, Deccan, Pune',
  },
  {
    id: 'r5',
    name: 'Puran Poli Ghar',
    cuisine: 'Traditional Sweets · Maharashtrian',
    rating: 4.7,
    reviewCount: 340,
    deliveryTime: '35-45 min',
    deliveryFee: 25,
    minOrder: 120,
    cardColor: '#9370DB',
    isOpen: true,
    offer: 'First order 15% off',
    tags: ['Sweets', 'Pure Veg', 'Traditional'],
    address: 'Kasba Peth, Pune',
  },
];

export const FOODS: FoodItem[] = [
  // Misal Pav House
  {
    id: 'f1',
    restaurantId: 'r1',
    name: 'Kolhapuri Misal Pav',
    description: 'Fiery sprouted moth bean curry with spicy Kolhapuri masala, topped with crunchy sev, farsan, chopped onions and served with two soft pav buns',
    price: 85,
    originalPrice: 100,
    rating: 4.8,
    reviewCount: 432,
    category: 'Breakfast',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#FF6B00',
    prepTime: '15-20 min',
  },
  {
    id: 'f2',
    restaurantId: 'r1',
    name: 'Nashik Misal Pav',
    description: 'Medium-spicy sprout curry in Nashik style gravy with fluffy pav buns, topped with fresh farsan and pomegranate seeds',
    price: 75,
    rating: 4.5,
    reviewCount: 210,
    category: 'Breakfast',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#E84545',
    prepTime: '15 min',
  },
  {
    id: 'f3',
    restaurantId: 'r1',
    name: 'Sabudana Khichdi',
    description: 'Light and fluffy tapioca pearls sautéed with roasted peanuts, green chillies and fresh coconut — a perfect breakfast',
    price: 65,
    rating: 4.4,
    reviewCount: 178,
    category: 'Breakfast',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#C8A86B',
    prepTime: '10 min',
  },
  {
    id: 'f4',
    restaurantId: 'r1',
    name: 'Kanda Poha',
    description: 'Flattened rice with fried onions, mustard seeds, turmeric, fresh coriander and a squeeze of lemon — classic Maharashtrian morning dish',
    price: 50,
    rating: 4.6,
    reviewCount: 389,
    category: 'Breakfast',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#F0B432',
    prepTime: '10 min',
  },

  // Aaswad Restaurant
  {
    id: 'f5',
    restaurantId: 'r2',
    name: 'Maharashtrian Thali',
    description: 'Complete Maharashtrian meal with rice, chapati, dal, amti, sabzi, papad, pickle, salad and a sweet — a wholesome traditional feast',
    price: 199,
    originalPrice: 249,
    rating: 4.7,
    reviewCount: 562,
    category: 'Thali',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#2D6A4F',
    prepTime: '20-25 min',
  },
  {
    id: 'f6',
    restaurantId: 'r2',
    name: 'Mini Thali',
    description: 'Smaller version of our famous thali with rice, 2 chapatis, dal, sabzi and a pickle — ideal for one person on the go',
    price: 149,
    rating: 4.5,
    reviewCount: 290,
    category: 'Thali',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#40916C',
    prepTime: '15-20 min',
  },
  {
    id: 'f7',
    restaurantId: 'r2',
    name: 'Masale Bhaat',
    description: 'Fragrant spiced rice cooked with seasonal vegetables and authentic Maharashtrian goda masala — a festive delicacy',
    price: 120,
    rating: 4.6,
    reviewCount: 198,
    category: 'Main Course',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#D4A017',
    prepTime: '20 min',
  },
  {
    id: 'f8',
    restaurantId: 'r2',
    name: 'Pithla Bhakri',
    description: 'Rustic besan gravy seasoned with ginger, garlic and mustard seeds served with soft jowar bhakri — soulful Maharashtrian comfort food',
    price: 90,
    rating: 4.8,
    reviewCount: 340,
    category: 'Main Course',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#C77B3A',
    prepTime: '15 min',
  },

  // Shree Krishna Tiffin
  {
    id: 'f9',
    restaurantId: 'r3',
    name: 'Zunka Bhakar',
    description: 'Dry spiced besan with pearl millet bhakri, green chilly and raw onion — traditional village-style Maharashtrian lunch',
    price: 70,
    rating: 4.5,
    reviewCount: 145,
    category: 'Main Course',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#9B6B3E',
    prepTime: '12 min',
  },
  {
    id: 'f10',
    restaurantId: 'r3',
    name: 'Bharli Vangi',
    description: 'Tender baby brinjals stuffed with roasted peanut and coconut masala, slow-cooked to perfection — a Maharashtrian favourite',
    price: 110,
    rating: 4.7,
    reviewCount: 178,
    category: 'Main Course',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#5C3566',
    prepTime: '20 min',
  },
  {
    id: 'f11',
    restaurantId: 'r3',
    name: 'Shrikhand Puri',
    description: 'Creamy saffron-flavoured strained yogurt paired with hot puffy puris — a beloved Maharashtrian sweet and savoury combination',
    price: 130,
    rating: 4.9,
    reviewCount: 234,
    category: 'Desserts',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#E8A838',
    prepTime: '10 min',
  },
  {
    id: 'f12',
    restaurantId: 'r3',
    name: 'Sol Kadi',
    description: 'Refreshing kokum and coconut milk drink with garlic and cumin — a cooling digestive drink from the Konkan coast',
    price: 45,
    rating: 4.4,
    reviewCount: 167,
    category: 'Drinks',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#C13584',
    prepTime: '5 min',
  },

  // Vada Pav King
  {
    id: 'f13',
    restaurantId: 'r4',
    name: 'Classic Vada Pav',
    description: 'Mumbai\'s favourite street food — golden batata vada in fluffy pav with green chutney, dry garlic chutney and fried green chilli',
    price: 30,
    rating: 4.7,
    reviewCount: 1256,
    category: 'Snacks',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#DAA520',
    prepTime: '5-10 min',
  },
  {
    id: 'f14',
    restaurantId: 'r4',
    name: 'Cheese Vada Pav',
    description: 'Our classic vada pav loaded with melted cheese slice and a drizzle of spicy schezwan sauce — the ultimate indulgent upgrade',
    price: 50,
    rating: 4.6,
    reviewCount: 678,
    category: 'Snacks',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#E8A020',
    prepTime: '8 min',
  },
  {
    id: 'f15',
    restaurantId: 'r4',
    name: 'Pav Bhaji',
    description: 'Buttery mashed vegetables in tangy tomato gravy served with toasted pav buns, chopped onions and lemon — Mumbai street classic',
    price: 90,
    rating: 4.5,
    reviewCount: 543,
    category: 'Main Course',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#E05C2B',
    prepTime: '15 min',
  },
  {
    id: 'f16',
    restaurantId: 'r4',
    name: 'Dabeli',
    description: 'Sweet and spicy potato filling in a pav bun topped with pomegranate, sev, and two types of chutneys — Kutchi street food in Maharashtrian style',
    price: 35,
    rating: 4.4,
    reviewCount: 289,
    category: 'Snacks',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#C0392B',
    prepTime: '8 min',
  },

  // Puran Poli Ghar
  {
    id: 'f17',
    restaurantId: 'r5',
    name: 'Puran Poli',
    description: 'Soft whole wheat flatbread stuffed with sweet chana dal and jaggery filling, served warm with ghee — a festive Maharashtrian sweet',
    price: 60,
    rating: 4.9,
    reviewCount: 234,
    category: 'Desserts',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#D4892A',
    prepTime: '20 min',
  },
  {
    id: 'f18',
    restaurantId: 'r5',
    name: 'Steamed Modak',
    description: 'Sacred rice flour dumplings stuffed with coconut and jaggery filling, steamed to perfection — the favourite sweet of Lord Ganesha',
    price: 80,
    originalPrice: 100,
    rating: 4.8,
    reviewCount: 189,
    category: 'Desserts',
    isVeg: true,
    isBestseller: true,
    isAvailable: true,
    cardColor: '#7B5E3E',
    prepTime: '25 min',
  },
  {
    id: 'f19',
    restaurantId: 'r5',
    name: 'Basundi',
    description: 'Thick creamy reduced milk flavoured with saffron, cardamom and nutmeg, garnished with dry fruits — a rich Maharashtrian dessert',
    price: 90,
    rating: 4.7,
    reviewCount: 156,
    category: 'Desserts',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#C8A056',
    prepTime: '10 min',
  },
  {
    id: 'f20',
    restaurantId: 'r5',
    name: 'Masala Chai',
    description: 'Strong Pune-style cutting chai with freshly ground ginger, cardamom, cloves and black pepper — the perfect companion for any snack',
    price: 25,
    rating: 4.5,
    reviewCount: 312,
    category: 'Drinks',
    isVeg: true,
    isBestseller: false,
    isAvailable: true,
    cardColor: '#8B5E3C',
    prepTime: '5 min',
  },
];

export const FEATURED_IDS = ['f1', 'f5', 'f13', 'f17', 'f8', 'f11'];
export const POPULAR_RESTAURANT_IDS = ['r1', 'r4', 'r2', 'r3', 'r5'];

export function getRestaurant(id: string): Restaurant | undefined {
  return RESTAURANTS.find(r => r.id === id);
}

export function getFoodsByRestaurant(restaurantId: string): FoodItem[] {
  return FOODS.filter(f => f.restaurantId === restaurantId);
}

export function getFoodById(id: string): FoodItem | undefined {
  return FOODS.find(f => f.id === id);
}
