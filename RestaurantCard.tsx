import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { RatingStars } from './RatingStars';
import type { Restaurant } from '@/data';

// Map restaurant ID → banner image
export const RESTAURANT_IMAGES: Record<string, any> = {
  r1: require('@/assets/images/rest-r1.jpg'),
  r2: require('@/assets/images/rest-r2.jpg'),
  r3: require('@/assets/images/rest-r3.jpg'),
  r4: require('@/assets/images/rest-r4.jpg'),
  r5: require('@/assets/images/rest-r5.jpg'),
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  restaurant: Restaurant;
  onPress: () => void;
};

export function RestaurantCard({ restaurant, onPress }: Props) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const img = RESTAURANT_IMAGES[restaurant.id];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.98, { damping: 15, stiffness: 200 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
      style={[styles.card, { backgroundColor: colors.card }, cardStyle]}
    >
      {/* Banner */}
      <View style={styles.bannerWrap}>
        {img ? (
          <Image source={img} style={styles.bannerImage} contentFit="cover" transition={300} />
        ) : (
          <View style={[styles.bannerImage, { backgroundColor: restaurant.cardColor }]} />
        )}
        {/* gradient overlay for readability */}
        <View style={styles.bannerGradient} />

        {!restaurant.isOpen && (
          <View style={styles.closedOverlay}>
            <Text style={styles.closedText}>Currently Closed</Text>
          </View>
        )}
        {restaurant.offer && (
          <View style={styles.offerBadge}>
            <Feather name="tag" size={10} color="#fff" />
            <Text style={styles.offerText}>{restaurant.offer}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{restaurant.name}</Text>
          <View style={[styles.ratingPill, { backgroundColor: '#22C55E' }]}>
            <Feather name="star" size={11} color="#fff" />
            <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text>
          </View>
        </View>
        <Text style={[styles.cuisine, { color: colors.mutedForeground }]}>{restaurant.cuisine}</Text>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{restaurant.deliveryTime}</Text>
          </View>
          <View style={styles.dot} />
          <View style={styles.metaItem}>
            <Feather name="truck" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {restaurant.deliveryFee === 0 ? 'Free delivery' : `₹${restaurant.deliveryFee} delivery`}
            </Text>
          </View>
          {restaurant.minOrder > 0 && (
            <>
              <View style={styles.dot} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>Min ₹{restaurant.minOrder}</Text>
            </>
          )}
        </View>

        {restaurant.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {restaurant.tags.slice(0, 3).map(tag => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.muted }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, overflow: 'hidden', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  bannerWrap: { height: 150, position: 'relative' },
  bannerImage: { width: '100%', height: 150 },
  bannerGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.12)' },
  closedOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center' },
  closedText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 16 },
  offerBadge: { position: 'absolute', bottom: 10, left: 12, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FF6B00', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  offerText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  info: { padding: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontFamily: 'Inter_700Bold', fontSize: 17, flex: 1, marginRight: 8 },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 12 },
  cuisine: { fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 10 },
  divider: { height: 1, marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#ccc' },
  tagsRow: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontFamily: 'Inter_500Medium', fontSize: 11 },
});
