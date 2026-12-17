import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInLeft,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { useCart, type CartItem } from '@/context/CartContext';
import { FOOD_IMAGES } from '@/components/FoodCard';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  item: CartItem;
};

export function CartItemCard({ item }: Props) {
  const colors = useColors();
  const { updateQuantity } = useCart();

  const minusScale = useSharedValue(1);
  const plusScale = useSharedValue(1);

  const minusStyle = useAnimatedStyle(() => ({ transform: [{ scale: minusScale.value }] }));
  const plusStyle = useAnimatedStyle(() => ({ transform: [{ scale: plusScale.value }] }));

  function bounce(sv: SharedValue<number>) {
    sv.value = withSpring(0.75, { damping: 5 }, () => {
      sv.value = withSpring(1, { damping: 10 });
    });
  }

  function handleIncrease() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bounce(plusScale);
    updateQuantity(item.foodId, item.quantity + 1);
  }

  function handleDecrease() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bounce(minusScale);
    updateQuantity(item.foodId, item.quantity - 1);
  }

  const img = FOOD_IMAGES[item.foodId];

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* Food image */}
      <View style={styles.imageWrap}>
        {img ? (
          <Image source={img} style={styles.image} contentFit="cover" transition={200} />
        ) : (
          <View style={[styles.image, { backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' }]}>
            <Feather name="image" size={20} color={colors.border} />
          </View>
        )}
        <View style={[styles.vegBadge, { borderColor: item.isVeg ? colors.vegDot : colors.nonVegDot, backgroundColor: colors.card }]}>
          <View style={[styles.vegFill, { backgroundColor: item.isVeg ? colors.vegDot : colors.nonVegDot }]} />
        </View>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
        <Text style={[styles.unitPrice, { color: colors.mutedForeground }]}>₹{item.price} per item</Text>
      </View>

      {/* Right: total + qty controls */}
      <View style={styles.right}>
        <Text style={[styles.total, { color: colors.text }]}>₹{item.price * item.quantity}</Text>
        <View style={[styles.qtyRow, { borderColor: colors.primary, backgroundColor: colors.background }]}>
          <Animated.View style={minusStyle}>
            <Pressable onPress={handleDecrease} style={styles.qtyBtn} hitSlop={4}>
              <Feather
                name={item.quantity === 1 ? 'trash-2' : 'minus'}
                size={14}
                color={item.quantity === 1 ? colors.destructive : colors.primary}
              />
            </Pressable>
          </Animated.View>
          <Text style={[styles.qtyNum, { color: colors.primary }]}>{item.quantity}</Text>
          <Animated.View style={plusStyle}>
            <Pressable onPress={handleIncrease} style={styles.qtyBtn} hitSlop={4}>
              <Feather name="plus" size={14} color={colors.primary} />
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  imageWrap: { position: 'relative' },
  image: { width: 64, height: 64, borderRadius: 12 },
  vegBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 16,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegFill: { width: 7, height: 7, borderRadius: 3.5 },
  info: { flex: 1 },
  name: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 19 },
  unitPrice: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 3 },
  right: { alignItems: 'flex-end', gap: 8 },
  total: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    overflow: 'hidden',
  },
  qtyBtn: { paddingHorizontal: 9, paddingVertical: 7 },
  qtyNum: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    minWidth: 22,
    textAlign: 'center',
  },
});
