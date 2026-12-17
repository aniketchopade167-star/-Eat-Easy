import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFoodById, getRestaurant } from '@/data';
import { isValidQuantity } from '@/utils/validation';
import { useAuth } from '@/context/AuthContext';

export type OrderItem = {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
};

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered';

export type Order = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  placedAt: string;
  address: string;
  paymentMethod: string;
  estimatedMinutes: number;
  couponCode?: string;
};

type OrderContextType = {
  orders: Order[];
  placeOrder: (order: Omit<Order, 'id' | 'placedAt' | 'status' | 'estimatedMinutes'>) => Order;
  getOrder: (id: string) => Order | undefined;
};

const OrderContext = createContext<OrderContextType | null>(null);
const ORDERS_KEY = 'eat_easy_orders';

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const { user } = useAuth();
  const storageKey = `${ORDERS_KEY}_${user?.id ?? 'guest'}`;

  useEffect(() => {
    setOrders([]);
    AsyncStorage.getItem(storageKey).then(raw => {
      if (!raw) return;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setOrders(parsed as Order[]);
      } catch {
        setOrders([]);
      }
    });
  }, [storageKey]);

  function placeOrder(data: Omit<Order, 'id' | 'placedAt' | 'status' | 'estimatedMinutes'>): Order {
    if (!data.items.length || !data.address.trim()) {
      throw new Error('Order details are incomplete');
    }
    if (!data.address.match(/\n/)) {
      throw new Error('Delivery address is incomplete');
    }

    const trustedItems = data.items.map(item => {
      const food = getFoodById(item.foodId);
      if (!food || !food.isAvailable || !isValidQuantity(item.quantity)) {
        throw new Error('One or more cart items are no longer available');
      }
      return {
        foodId: food.id,
        name: food.name,
        price: food.price,
        quantity: item.quantity,
        isVeg: food.isVeg,
      };
    });
    const restaurant = getFoodById(trustedItems[0].foodId)?.restaurantId;
    if (!restaurant || trustedItems.some(item => getFoodById(item.foodId)?.restaurantId !== restaurant)) {
      throw new Error('All items must be from one restaurant');
    }
    if (data.paymentMethod !== 'Cash on Delivery') {
      throw new Error('This payment method is not available');
    }

    const subtotal = trustedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = 30;
    const coupon = data.couponCode?.toUpperCase();
    let discount = 0;
    if (coupon === 'WELCOME20') discount = Math.min(Math.round(subtotal * 0.2), 100);
    if (coupon === 'MAHARASHTRIAN') discount = 50;
    if (coupon === 'EAT10') discount = Math.min(Math.round(subtotal * 0.1), 80);
    discount = Math.min(discount, subtotal + deliveryFee);
    const total = Math.max(0, subtotal + deliveryFee - discount);

    const order: Order = {
      ...data,
      restaurantId: restaurant,
      restaurantName: getRestaurant(restaurant)?.name ?? 'Eat-Easy Restaurant',
      items: trustedItems,
      subtotal,
      deliveryFee,
      discount,
      total,
      id: `ORD${Date.now().toString().slice(-8)}`,
      placedAt: new Date().toISOString(),
      status: 'placed',
      estimatedMinutes: Math.floor(Math.random() * 20) + 30,
    };
    const updated = [order, ...orders];
    setOrders(updated);
    AsyncStorage.setItem(storageKey, JSON.stringify(updated));
    return order;
  }

  function getOrder(id: string) {
    return orders.find(o => o.id === id);
  }

  return (
    <OrderContext.Provider value={{ orders, placeOrder, getOrder }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used inside OrderProvider');
  return ctx;
}
