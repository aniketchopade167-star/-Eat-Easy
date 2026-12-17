import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import type { Order, OrderStatus } from '@/context/OrderContext';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  placed:           { label: 'Order Placed',      color: '#007AFF', icon: 'check-circle' },
  confirmed:        { label: 'Confirmed',          color: '#5856D6', icon: 'check-circle' },
  preparing:        { label: 'Being Prepared',     color: '#FF9500', icon: 'activity' },
  out_for_delivery: { label: 'Out for Delivery',   color: '#FF6B00', icon: 'truck' },
  delivered:        { label: 'Delivered',          color: '#22C55E', icon: 'check-circle' },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  order: Order;
  onPress?: () => void;
};

export function OrderCard({ order, onPress }: Props) {
  const colors = useColors();
  const status = STATUS_CONFIG[order.status];
  const date = new Date(order.placedAt);
  const dateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const scale = useSharedValue(1);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { if (onPress) scale.value = withSpring(0.98, { damping: 15 }); }}
      onPressOut={() => { if (onPress) scale.value = withSpring(1, { damping: 12 }); }}
      style={[styles.card, { backgroundColor: colors.card }, scaleStyle]}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={[styles.restaurant, { color: colors.text }]} numberOfLines={1}>
            {order.restaurantName}
          </Text>
          <Text style={[styles.orderId, { color: colors.mutedForeground }]}>#{order.id}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: `${status.color}18` }]}>
          <Feather name={status.icon as any} size={12} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Items */}
      <Text style={[styles.items, { color: colors.mutedForeground }]} numberOfLines={2}>
        {order.items.map(i => `${i.name} ×${i.quantity}`).join(' · ')}
      </Text>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Feather name="calendar" size={12} color={colors.mutedForeground} />
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {dateStr} · {timeStr}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={[styles.total, { color: colors.text }]}>₹{order.total}</Text>
          <View style={[styles.payBadge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.payText, { color: colors.mutedForeground }]}>
              {order.paymentMethod}
            </Text>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  restaurant: { fontFamily: 'Inter_700Bold', fontSize: 16, marginBottom: 2 },
  orderId: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  divider: { height: 1, marginBottom: 12 },
  items: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19, marginBottom: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  totalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  total: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  payBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  payText: { fontFamily: 'Inter_400Regular', fontSize: 11 },
});
