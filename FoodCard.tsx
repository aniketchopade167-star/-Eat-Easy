import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { useCart } from '@/context/CartContext';
import { getRestaurant, type FoodItem } from '@/data';

// Map of all 20 food images
export const FOOD_IMAGES: Record<string, any> = {
  f1:  require('@/assets/images/food-f1.jpg'),
  f2:  require('@/assets/images/food-f2.jpg'),
  f3:  require('@/assets/images/food-f3.jpg'),
  f4:  require('@/assets/images/food-f4.jpg'),
  f5:  require('@/assets/images/food-f5.jpg'),
  f6:  require('@/assets/images/food-f6.jpg'),
  f7:  require('@/assets/images/food-f7.jpg'),
  f8:  require('@/assets/images/food-f8.jpg'),
  f9:  require('@/assets/images/food-f9.jpg'),
  f10: require('@/assets/images/food-f10.jpg'),
  f11: require('@/assets/images/food-f11.jpg'),
  f12: require('@/assets/images/food-f12.jpg'),
  f13: require('@/assets/images/food-f13.jpg'),
  f14: require('@/assets/images/food-f14.jpg'),
  f15: require('@/assets/images/food-f15.jpg'),
  f16: require('@/assets/images/food-f16.jpg'),
  f17: require('@/assets/images/food-f17.jpg'),
  f18: require('@/assets/images/food-f18.jpg'),
  f19: require('@/assets/images/food-f19.jpg'),
  f20: require('@/assets/images/food-f20.jpg'),
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  food: FoodItem;
  onPress: () => void;
  horizontal?: boolean;
};

export function FoodCard({ food, onPress, horizontal = false }: Props) {
  const colors = useColors();
  const { items, addItem, updateQuantity } = useCart();
  const cartItem = items.find(i => i.foodId === food.id);
  const qty = cartItem?.quantity ?? 0;
  const restaurant = getRestaurant(food.restaurantId);

  const scale = useSharedValue(1);
  const addBtnScale = useSharedValue(1);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const addBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addBtnScale.value }],
  }));

  function handlePressIn() {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 200 });
  }
  function handlePressOut() {
    scale.value = withSpring(1, { damping: 12, stiffness: 150 });
  }

  function handleAdd() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addBtnScale.value = withSpring(0.8, { damping: 6 }, () => {
      addBtnScale.value = withSpring(1, { damping: 10 });
    });
    addItem(food, restaurant?.name ?? '');
  }

  function handleIncrease() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateQuantity(food.id, qty + 1);
  }

  function handleDecrease() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateQuantity(food.id, qty - 1);
  }

  const img = FOOD_IMAGES[food.id];

  if (horizontal) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.hCard, { backgroundColor: colors.card }, cardStyle]}
      >
        <View style={styles.hImageWrap}>
          {img ? (
            <Image source={img} style={styles.hImage} contentFit="cover" transition={200} />
          ) : (
            <View style={[styles.hImage, { backgroundColor: food.cardColor }]} />
          )}
          {food.isBestseller && (
            <View style={styles.badge}><Text style={styles.badgeText}>BESTSELLER</Text></View>
          )}
          <View style={[styles.vegCorner, { borderColor: food.isVeg ? colors.vegDot : colors.nonVegDot }]}>
            <View style={[styles.vegFill, { backgroundColor: food.isVeg ? colors.vegDot : colors.nonVegDot }]} />
          </View>
        </View>
        <View style={styles.hInfo}>
          <Text style={[styles.hName, { color: colors.text }]} numberOfLines={2}>{food.name}</Text>
          <Text style={[styles.hDesc, { color: colors.mutedForeground }]} numberOfLines={1}>{food.description}</Text>
          <View style={styles.hBottom}>
            <View>
              <Text style={[styles.price, { color: colors.text }]}>₹{food.price}</Text>
              {food.originalPrice && (
                <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>₹{food.originalPrice}</Text>
              )}
            </View>
            {qty === 0 ? (
              <Animated.View style={addBtnStyle}>
                <Pressable onPress={handleAdd} style={[styles.addBtn, { borderColor: colors.primary }]}>
                  <Text style={[styles.addBtnText, { color: colors.primary }]}>ADD</Text>
                </Pressable>
              </Animated.View>
            ) : (
              <View style={[styles.qtyRow, { borderColor: colors.primary }]}>
                <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                  <Feather name="minus" size={14} color={colors.primary} />
                </Pressable>
                <Text style={[styles.qtyNum, { color: colors.primary }]}>{qty}</Text>
                <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                  <Feather name="plus" size={14} color={colors.primary} />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.vCard, { backgroundColor: colors.card }, cardStyle]}
    >
      <View style={styles.vImageWrap}>
        {img ? (
          <Image source={img} style={styles.vImage} contentFit="cover" transition={200} />
        ) : (
          <View style={[styles.vImage, { backgroundColor: food.cardColor }]} />
        )}
        {food.isBestseller && (
          <View style={[styles.badge, styles.vBadge]}><Text style={styles.badgeText}>BESTSELLER</Text></View>
        )}
      </View>
      <View style={styles.vInfo}>
        <View style={styles.vegRow}>
          <View style={[styles.vegDot, { borderColor: food.isVeg ? colors.vegDot : colors.nonVegDot }]}>
            <View style={[styles.vegFill, { backgroundColor: food.isVeg ? colors.vegDot : colors.nonVegDot }]} />
          </View>
          <Text style={[styles.vCat, { color: colors.mutedForeground }]}>{food.category}</Text>
        </View>
        <Text style={[styles.vName, { color: colors.text }]} numberOfLines={1}>{food.name}</Text>
        <Text style={[styles.vDesc, { color: colors.mutedForeground }]} numberOfLines={2}>{food.description}</Text>
        <View style={styles.vBottom}>
          <Text style={[styles.price, { color: colors.text }]}>₹{food.price}</Text>
          {qty === 0 ? (
            <Animated.View style={addBtnStyle}>
              <Pressable onPress={handleAdd} style={[styles.addBtn, { borderColor: colors.primary }]}>
                <Text style={[styles.addBtnText, { color: colors.primary }]}>ADD</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <View style={[styles.qtyRow, { borderColor: colors.primary }]}>
              <Pressable onPress={handleDecrease} style={styles.qtyBtn}>
                <Feather name="minus" size={14} color={colors.primary} />
              </Pressable>
              <Text style={[styles.qtyNum, { color: colors.primary }]}>{qty}</Text>
              <Pressable onPress={handleIncrease} style={styles.qtyBtn}>
                <Feather name="plus" size={14} color={colors.primary} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  // Horizontal card (featured)
  hCard: { width: 210, borderRadius: 18, overflow: 'hidden', marginRight: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  hImageWrap: { height: 130, width: '100%', position: 'relative' },
  hImage: { width: '100%', height: '100%' },
  hInfo: { padding: 12 },
  hName: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginBottom: 3, marginTop: 2, lineHeight: 19 },
  hDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 10, lineHeight: 15 },
  hBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Vertical card (search results)
  vCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 14, flexDirection: 'row', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  vImageWrap: { width: 120, position: 'relative' },
  vImage: { width: 120, height: 120 },
  vBadge: { top: 6, left: 6, bottom: undefined, right: undefined },
  vInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  vCat: { fontFamily: 'Inter_400Regular', fontSize: 11, marginLeft: 6 },
  vName: { fontFamily: 'Inter_600SemiBold', fontSize: 15, marginTop: 2 },
  vDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 4, flex: 1, lineHeight: 17 },
  vBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  // Shared
  vegRow: { flexDirection: 'row', alignItems: 'center' },
  vegDot: { width: 14, height: 14, borderRadius: 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  vegCorner: { position: 'absolute', top: 8, left: 8, width: 16, height: 16, borderRadius: 3, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.9)' },
  vegFill: { width: 7, height: 7, borderRadius: 3.5 },
  badge: { position: 'absolute', bottom: 8, left: 0, backgroundColor: '#FF6B00', paddingHorizontal: 8, paddingVertical: 4, borderTopRightRadius: 6, borderBottomRightRadius: 6 },
  badgeText: { color: '#fff', fontSize: 9, fontFamily: 'Inter_700Bold', letterSpacing: 0.5 },
  price: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  originalPrice: { fontFamily: 'Inter_400Regular', fontSize: 12, textDecorationLine: 'line-through' },
  addBtn: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  addBtnText: { fontFamily: 'Inter_700Bold', fontSize: 13, letterSpacing: 0.5 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 8, overflow: 'hidden' },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  qtyNum: { fontFamily: 'Inter_700Bold', fontSize: 14, paddingHorizontal: 4, minWidth: 20, textAlign: 'center' },
});
