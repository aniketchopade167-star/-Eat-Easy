import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Category } from '@/data';

type Props = {
  category: Category;
  selected: boolean;
  onPress: () => void;
};

export function CategoryChip({ category, selected, onPress }: Props) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? category.color : colors.card,
          borderColor: selected ? category.color : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: selected ? 'rgba(255,255,255,0.25)' : `${category.color}22` }]}>
        <Feather name={category.icon as any} size={16} color={selected ? '#fff' : category.color} />
      </View>
      <Text style={[styles.label, { color: selected ? '#fff' : colors.text }]}>{category.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 50,
    borderWidth: 1,
    marginRight: 10,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
});
