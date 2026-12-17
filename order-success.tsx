import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';

export default function OrderSuccessScreen() {
  const { orderId, estimatedMinutes } = useLocalSearchParams<{ orderId: string; estimatedMinutes: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 5, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const STATUS_STEPS = [
    { icon: 'check-circle', label: 'Order Placed', done: true },
    { icon: 'check-circle', label: 'Confirmed', done: false },
    { icon: 'activity', label: 'Preparing', done: false },
    { icon: 'truck', label: 'Out for Delivery', done: false },
    { icon: 'home', label: 'Delivered', done: false },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LinearGradient colors={[colors.background, colors.background]} style={styles.root}>
        <View style={[styles.root, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
          {/* Success animation */}
          <Animated.View style={[styles.successCircle, { transform: [{ scale: scaleAnim }], backgroundColor: `${colors.success}20` }]}>
            <View style={[styles.successInner, { backgroundColor: colors.success }]}>
              <Feather name="check" size={48} color="#fff" />
            </View>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
            <Text style={[styles.title, { color: colors.text }]}>Order Placed! 🎉</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Your delicious Maharashtrian food is on its way</Text>

            <View style={[styles.orderIdCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.orderIdLabel, { color: colors.mutedForeground }]}>Order ID</Text>
              <Text style={[styles.orderId, { color: colors.text }]}>#{orderId}</Text>
            </View>

            <View style={[styles.etaCard, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="clock" size={20} color={colors.primary} />
              <View>
                <Text style={[styles.etaLabel, { color: colors.primary }]}>Estimated Delivery</Text>
                <Text style={[styles.etaTime, { color: colors.text }]}>{estimatedMinutes} minutes</Text>
              </View>
            </View>

            {/* Status tracker */}
            <View style={[styles.tracker, { backgroundColor: colors.card }]}>
              <Text style={[styles.trackerTitle, { color: colors.text }]}>Order Status</Text>
              <View style={styles.steps}>
                {STATUS_STEPS.map((step, idx) => (
                  <React.Fragment key={step.label}>
                    <View style={styles.step}>
                      <View style={[styles.stepDot, { backgroundColor: idx === 0 ? colors.primary : colors.muted, borderColor: idx === 0 ? colors.primary : colors.border }]}>
                        <Feather name={step.icon as any} size={14} color={idx === 0 ? '#fff' : colors.mutedForeground} />
                      </View>
                      <Text style={[styles.stepLabel, { color: idx === 0 ? colors.primary : colors.mutedForeground }]}>{step.label}</Text>
                    </View>
                    {idx < STATUS_STEPS.length - 1 && (
                      <View style={[styles.stepLine, { backgroundColor: idx === 0 ? colors.primary : colors.border }]} />
                    )}
                  </React.Fragment>
                ))}
              </View>
            </View>
          </Animated.View>

          <Animated.View style={[styles.buttons, { opacity: fadeAnim }]}>
            <Pressable onPress={() => router.push('/(tabs)/orders')} style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
              <Feather name="package" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Track Order</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/')} style={[styles.secondaryBtn, { borderColor: colors.border }]}>
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Back to Home</Text>
            </Pressable>
          </Animated.View>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: 24 },
  successCircle: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  successInner: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  orderIdCard: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginBottom: 14 },
  orderIdLabel: { fontFamily: 'Inter_400Regular', fontSize: 13 },
  orderId: { fontFamily: 'Inter_700Bold', fontSize: 16, marginLeft: 4 },
  etaCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 14, marginBottom: 20 },
  etaLabel: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  etaTime: { fontFamily: 'Inter_700Bold', fontSize: 20, marginTop: 2 },
  tracker: { borderRadius: 14, padding: 16, width: '100%', marginBottom: 10 },
  trackerTitle: { fontFamily: 'Inter_700Bold', fontSize: 15, marginBottom: 16 },
  steps: { flexDirection: 'row', alignItems: 'center' },
  step: { alignItems: 'center', gap: 4 },
  stepDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontFamily: 'Inter_500Medium', fontSize: 9, textAlign: 'center', maxWidth: 50 },
  stepLine: { flex: 1, height: 2, marginBottom: 14 },
  buttons: { width: '100%', gap: 12 },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 14 },
  primaryBtnText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 16 },
  secondaryBtn: { alignItems: 'center', paddingVertical: 16, borderRadius: 14, borderWidth: 1 },
  secondaryBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
});
