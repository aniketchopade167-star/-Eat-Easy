import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { getFoodById, type FoodItem } from '@/data';
import { isValidQuantity } from '@/utils/validation';

export type CartItem = {
  foodId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
};

const COUPONS: Record<string, { type: 'percent' | 'flat'; value: number; maxDiscount?: number }> = {
  WELCOME20: { type: 'percent', value: 20, maxDiscount: 100 },
  MAHARASHTRIAN: { type: 'flat', value: 50 },
  EAT10: { type: 'percent', value: 10, maxDiscount: 80 },
};

type CartContextType = {
  items: CartItem[];
  addItem: (food: FoodItem, restaurantName: string) => void;
  removeItem: (foodId: string) => void;
  updateQuantity: (foodId: string, qty: number) => void;
  clearCart: () => void;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  itemCount: number;
  couponCode: string;
  appliedCoupon: string;
  setCouponCode: (code: string) => void;
  applyCoupon: () => { success: boolean; message: string };
  removeCoupon: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const CART_KEY = 'eat_easy_cart';
const COUPON_KEY = 'eat_easy_coupon';
const DELIVERY_FEE = 30;
const MAX_QUANTITY = 20;

function sanitizeItem(value: unknown): CartItem | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Partial<CartItem>;
  if (typeof candidate.foodId !== 'string' || !isValidQuantity(candidate.quantity)) return null;

  const food = getFoodById(candidate.foodId);
  if (!food || !food.isAvailable) return null;

  return {
    foodId: food.id,
    restaurantId: food.restaurantId,
    restaurantName: typeof candidate.restaurantName === 'string' ? candidate.restaurantName : '',
    name: food.name,
    price: food.price,
    quantity: Math.min(candidate.quantity, MAX_QUANTITY),
    isVeg: food.isVeg,
  };
}

function sanitizeItems(values: unknown): CartItem[] {
  if (!Array.isArray(values)) return [];
  const sanitized = values.map(sanitizeItem).filter((item): item is CartItem => item !== null);
  const restaurantId = sanitized[0]?.restaurantId;
  return restaurantId ? sanitized.filter(item => item.restaurantId === restaurantId) : [];
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY).then(raw => {
      if (!raw) return;
      try {
        const safeItems = sanitizeItems(JSON.parse(raw));
        setItems(safeItems);
        if (safeItems.length === 0) AsyncStorage.removeItem(CART_KEY);
        else AsyncStorage.setItem(CART_KEY, JSON.stringify(safeItems));
      } catch {
        setItems([]);
        AsyncStorage.removeItem(CART_KEY);
      }
    });
    AsyncStorage.getItem(COUPON_KEY).then(raw => {
      if (raw) setAppliedCoupon(raw);
    });
  }, []);

  const save = useCallback(async (newItems: CartItem[]) => {
    setItems(newItems);
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(newItems));
  }, []);

  function addItem(food: FoodItem, restaurantName: string) {
    const differentRestaurant = items.length > 0 && items[0].restaurantId !== food.restaurantId;
    if (differentRestaurant) {
      Alert.alert(
        'Start new cart?',
        `Your cart has items from ${items[0].restaurantName}. Adding this item will clear your current cart.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Start New Cart', style: 'destructive',
            onPress: () => {
              const newItem: CartItem = { foodId: food.id, restaurantId: food.restaurantId, restaurantName, name: food.name, price: food.price, quantity: 1, isVeg: food.isVeg };
              save([newItem]);
              setAppliedCoupon('');
              AsyncStorage.removeItem(COUPON_KEY);
            },
          },
        ],
      );
      return;
    }

    const existing = items.find(i => i.foodId === food.id);
    if (existing) {
      save(items.map(i => i.foodId === food.id ? { ...i, quantity: Math.min(i.quantity + 1, MAX_QUANTITY) } : i));
    } else {
      const newItem: CartItem = { foodId: food.id, restaurantId: food.restaurantId, restaurantName, name: food.name, price: food.price, quantity: 1, isVeg: food.isVeg };
      save([...items, newItem]);
    }
  }

  function removeItem(foodId: string) {
    save(items.filter(i => i.foodId !== foodId));
  }

  function updateQuantity(foodId: string, qty: number) {
    if (qty <= 0) { removeItem(foodId); return; }
    if (!Number.isInteger(qty) || qty > MAX_QUANTITY) return;
    save(items.map(i => i.foodId === foodId ? { ...i, quantity: qty } : i));
  }

  function clearCart() {
    save([]);
    setAppliedCoupon('');
    AsyncStorage.removeItem(COUPON_KEY);
  }

  function applyCoupon(): { success: boolean; message: string } {
    const code = couponCode.trim().toUpperCase();
    const coupon = COUPONS[code];
    if (!coupon) return { success: false, message: 'Invalid coupon code' };
    setAppliedCoupon(code);
    AsyncStorage.setItem(COUPON_KEY, code);
    return { success: true, message: `Coupon ${code} applied!` };
  }

  function removeCoupon() {
    setAppliedCoupon('');
    setCouponCode('');
    AsyncStorage.removeItem(COUPON_KEY);
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const fee = items.length > 0 ? DELIVERY_FEE : 0;

  let discount = 0;
  if (appliedCoupon && COUPONS[appliedCoupon]) {
    const c = COUPONS[appliedCoupon];
    if (c.type === 'percent') {
      discount = Math.round(subtotal * c.value / 100);
      if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
    } else {
      discount = c.value;
    }
  }

  const total = Math.max(0, subtotal + fee - discount);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, subtotal, deliveryFee: fee, discount, total, itemCount, couponCode, appliedCoupon, setCouponCode, applyCoupon, removeCoupon }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
