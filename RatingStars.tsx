import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

type Props = {
  rating: number;
  reviewCount?: number;
  size?: number;
  showCount?: boolean;
};

export function RatingStars({ rating, reviewCount, size = 12, showCount = true }: Props) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Feather name="star" size={size} color={colors.star} />
      <Text style={[styles.rating, { fontSize: size, color: colors.text }]}>{rating.toFixed(1)}</Text>
      {showCount && reviewCount !== undefined && (
        <Text style={[styles.count, { fontSize: size - 1, color: colors.mutedForeground }]}>
          ({reviewCount > 999 ? `${(reviewCount / 1000).toFixed(1)}k` : reviewCount})
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rating: { fontFamily: 'Inter_600SemiBold' },
  count: { fontFamily: 'Inter_400Regular' },
});
