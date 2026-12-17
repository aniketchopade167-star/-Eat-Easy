import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrderContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { isValidIndianPhone, isValidName } from '@/utils/validation';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PaymentMethod = 'cod' | 'upi' | 'card';

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; subtitle: string; icon: string }[] = [
  { id: 'cod',  label: 'Cash on Delivery',     subtitle: 'Pay when your order arrives',    icon: 'dollar-sign' },
  { id: 'upi',  label: 'UPI Payment',           subtitle: 'PhonePe, GPay, Paytm & more',   icon: 'smartphone' },
  { id: 'card', label: 'Credit / Debit Card',   subtitle: 'Visa, Mastercard, RuPay',        icon: 'credit-card' },
];

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, subtotal, deliveryFee, discount, total, clearCart, appliedCoupon } = useCart();
  const { placeOrder } = useOrders();
  const { user } = useAuth();
  const { location, savedAddresses } = useLocation();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(
    savedAddresses.length > 0
      ? savedAddresses[0].full
      : location.city !== 'Pune'
        ? location.displayName
        : ''
  );
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [placing, setPlacing] = useState(false);

  const placeScale = useSharedValue(1);
  const placeBtnStyle = useAnimatedStyle(() => ({ transform: [{ scale: placeScale.value }] }));

  async function handlePlaceOrder() {
    if (!items.length) {
      Alert.alert('Cart is empty', 'Add an item before checking out.');
      router.replace('/(tabs)/cart' as any);
      return;
    }
    if (!isValidName(name)) { Alert.alert('Invalid name', 'Please enter a valid name'); return; }
    if (!isValidIndianPhone(phone)) { Alert.alert('Invalid mobile number', 'Enter a valid 10-digit Indian mobile number'); return; }
    if (!address.trim() || address.trim().length > 300) {
      Alert.alert('Invalid address', 'Enter a delivery address up to 300 characters');
      return;
    }
    if (instructions.length > 300) {
      Alert.alert('Invalid instructions', 'Keep delivery instructions under 300 characters');
      return;
    }
    if (paymentMethod !== 'cod') {
      Alert.alert('Payment unavailable', 'Online payments are not connected yet. Choose Cash on Delivery.');
      return;
    }

    placeScale.value = withSpring(0.94, { damping: 6 }, () => {
      placeScale.value = withSpring(1, { damping: 10 });
    });

    setPlacing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const restaurantId = items[0]?.restaurantId ?? '';
    const restaurantName = items[0]?.restaurantName ?? '';

    let order;
    try {
      order = placeOrder({
      restaurantId,
      restaurantName,
        items: items.map(i => ({ foodId: i.foodId, name: i.name, price: i.price, quantity: i.quantity, isVeg: i.isVeg })),
      subtotal,
      deliveryFee,
      discount,
      total,
      address: `${name}, ${phone}\n${address}${instructions ? `\n📝 ${instructions}` : ''}`,
        paymentMethod: 'Cash on Delivery',
        couponCode: appliedCoupon,
      });
    } catch (error) {
      setPlacing(false);
      Alert.alert('Unable to place order', error instanceof Error ? error.message : 'Please review your order and try again.');
      return;
    }

    clearCart();
    setPlacing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace({
      pathname: '/order-success',
      params: { orderId: order.id, estimatedMinutes: order.estimatedMinutes.toString() },
    } as any);
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {/* Custom header */}
        <Animated.View
          entering={FadeInDown.duration(300)}
          style={[styles.header, { paddingTop: insets.top + 14, backgroundColor: colors.background, borderBottomColor: colors.border }]}
        >
          <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card }]} hitSlop={8}>
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
          <View style={{ width: 40 }} />
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 110 }}>

          {/* Delivery to label */}
          <Animated.View entering={FadeInDown.delay(40).duration(300)}>
            <Pressable
              onPress={() => router.push('/location-picker' as any)}
              style={[styles.locationBanner, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}30` }]}
            >
              <Feather name="map-pin" size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.locationBannerLabel, { color: colors.mutedForeground }]}>Delivering to</Text>
                <Text style={[styles.locationBannerCity, { color: colors.primary }]}>{location.displayName}</Text>
              </View>
              <Text style={[styles.locationChange, { color: colors.primary }]}>Change</Text>
            </Pressable>
          </Animated.View>

          {/* Saved addresses quick-pick */}
          {savedAddresses.length > 0 && (
            <Animated.View entering={FadeInDown.delay(60).duration(300)}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Saved Addresses</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
                {savedAddresses.map(addr => (
                  <Pressable
                    key={addr.id}
                    onPress={() => setAddress(addr.full)}
                    style={[
                      styles.savedAddressChip,
                      {
                        backgroundColor: address === addr.full ? `${colors.primary}15` : colors.card,
                        borderColor: address === addr.full ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Feather
                      name={addr.label === 'Home' ? 'home' : addr.label === 'Work' ? 'briefcase' : 'map-pin'}
                      size={14}
                      color={address === addr.full ? colors.primary : colors.mutedForeground}
                    />
                    <Text style={[styles.savedAddressLabel, { color: address === addr.full ? colors.primary : colors.text }]}>
                      {addr.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {/* Delivery Details */}
          <Animated.View entering={FadeInDown.delay(80).duration(300)}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Delivery Details</Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <InputField label="Full Name" value={name} onChangeText={setName} placeholder="Your full name" colors={colors} icon="user" />
              <Divider colors={colors} />
              <InputField label="Phone Number" value={phone} onChangeText={setPhone} placeholder="10-digit mobile number" colors={colors} icon="phone" keyboardType="phone-pad" />
              <Divider colors={colors} />
              <InputField label="Delivery Address" value={address} onChangeText={setAddress} placeholder="House/flat no, street, area, city" colors={colors} icon="map-pin" multiline />
              <Divider colors={colors} />
              <InputField label="Delivery Instructions (optional)" value={instructions} onChangeText={setInstructions} placeholder="e.g. Ring bell, leave at door" colors={colors} icon="message-circle" multiline />
            </View>
          </Animated.View>

          {/* Payment Method */}
          <Animated.View entering={FadeInDown.delay(120).duration(300)}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              {PAYMENT_OPTIONS.map((opt, idx) => (
                <React.Fragment key={opt.id}>
                  {idx > 0 && <Divider colors={colors} />}
                  <Pressable onPress={() => setPaymentMethod(opt.id)} style={styles.payOption}>
                    <View style={[styles.payIcon, {
                      backgroundColor: paymentMethod === opt.id ? `${colors.primary}18` : colors.muted,
                    }]}>
                      <Feather name={opt.icon as any} size={18} color={paymentMethod === opt.id ? colors.primary : colors.mutedForeground} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.payLabel, { color: colors.text }]}>{opt.label}</Text>
                      <Text style={[styles.paySub, { color: colors.mutedForeground }]}>{opt.subtitle}</Text>
                    </View>
                    <View style={[styles.radio, { borderColor: paymentMethod === opt.id ? colors.primary : colors.border }]}>
                      {paymentMethod === opt.id && <View style={[styles.radioFill, { backgroundColor: colors.primary }]} />}
                    </View>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          </Animated.View>

          {/* Order Summary */}
          <Animated.View entering={FadeInDown.delay(160).duration(300)}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              {items.map(item => (
                <View key={item.foodId} style={styles.summaryItem}>
                  <View style={[styles.miniVeg, { borderColor: item.isVeg ? colors.vegDot : colors.nonVegDot }]}>
                    <View style={[styles.miniVegFill, { backgroundColor: item.isVeg ? colors.vegDot : colors.nonVegDot }]} />
                  </View>
                  <Text style={[styles.summaryName, { color: colors.text }]} numberOfLines={1}>
                    {item.name} ×{item.quantity}
                  </Text>
                  <Text style={[styles.summaryPrice, { color: colors.text }]}>₹{item.price * item.quantity}</Text>
                </View>
              ))}
              <Divider colors={colors} />
              <BillRow label="Subtotal" value={`₹${subtotal}`} colors={colors} />
              <BillRow label="Delivery fee" value={deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`} colors={colors} valueColor={deliveryFee === 0 ? colors.success : undefined} />
              {discount > 0 && <BillRow label={`Coupon (${appliedCoupon})`} value={`-₹${discount}`} colors={colors} valueColor={colors.success} />}
              <Divider colors={colors} />
              <BillRow label="Total" value={`₹${total}`} colors={colors} bold />
            </View>
          </Animated.View>
        </ScrollView>

        {/* Place Order footer */}
        <View
          style={[styles.footer, { backgroundColor: colors.background, paddingBottom: insets.bottom + 16, borderTopColor: colors.border }]}
        >
          <View>
            <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>Payable Amount</Text>
            <Text style={[styles.footerTotal, { color: colors.text }]}>₹{total}</Text>
          </View>
          <AnimatedPressable
            onPress={handlePlaceOrder}
            disabled={placing}
            style={[styles.placeBtn, { backgroundColor: colors.primary, opacity: placing ? 0.65 : 1 }, placeBtnStyle]}
          >
            {placing ? (
              <Text style={styles.placeBtnText}>Placing…</Text>
            ) : (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Text style={styles.placeBtnText}>Place Order</Text>
              </>
            )}
          </AnimatedPressable>
        </View>
      </View>
    </>
  );
}

function Divider({ colors }: { colors: any }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function InputField({ label, value, onChangeText, placeholder, colors, icon, multiline, keyboardType }: any) {
  return (
    <View style={styles.inputRow}>
      <View style={[styles.inputIcon, { backgroundColor: `${colors.primary}15` }]}>
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          keyboardType={keyboardType}
          returnKeyType={multiline ? 'default' : 'done'}
        />
      </View>
    </View>
  );
}

function BillRow({ label, value, colors, bold, valueColor }: any) {
  return (
    <View style={styles.billRow}>
      <Text style={[styles.billLabel, { color: colors.mutedForeground, fontFamily: bold ? 'Inter_700Bold' : 'Inter_400Regular', fontSize: bold ? 15 : 14 }]}>
        {label}
      </Text>
      <Text style={[styles.billValue, { color: valueColor ?? colors.text, fontFamily: bold ? 'Inter_700Bold' : 'Inter_500Medium', fontSize: bold ? 15 : 14 }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  backBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  locationBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 4 },
  locationBannerLabel: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  locationBannerCity: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  locationChange: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  savedAddressChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  savedAddressLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 15, marginTop: 20, marginBottom: 10 },
  card: { borderRadius: 16, overflow: 'hidden' },
  divider: { height: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  inputIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 2, flexShrink: 0 },
  inputLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 3 },
  input: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  payOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  payIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  payLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  paySub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioFill: { width: 12, height: 12, borderRadius: 6 },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 9 },
  miniVeg: { width: 14, height: 14, borderRadius: 3, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  miniVegFill: { width: 7, height: 7, borderRadius: 3.5 },
  summaryName: { fontFamily: 'Inter_400Regular', fontSize: 14, flex: 1 },
  summaryPrice: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 7 },
  billLabel: {},
  billValue: {},
  footer: { borderTopWidth: 1, paddingTop: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 2 },
  footerTotal: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  placeBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 15, borderRadius: 14 },
  placeBtnText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 16 },
});
