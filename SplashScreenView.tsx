import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';

type Props = {
  onFinished: () => void;
};

export function SplashScreenView({ onFinished }: Props) {
  // Animation values
  const logoScale = useSharedValue(0.4);
  const logoOpacity = useSharedValue(0);
  const logoGlow = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(20);
  const dotsOpacity = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const ringScale1 = useSharedValue(0);
  const ringScale2 = useSharedValue(0);
  const ringOpacity1 = useSharedValue(0);
  const ringOpacity2 = useSharedValue(0);

  useEffect(() => {
    // Step 1: Logo zooms in with spring
    logoScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    logoOpacity.value = withTiming(1, { duration: 400 });

    // Step 2: Glow pulse
    logoGlow.value = withDelay(300, withTiming(1, { duration: 500 }));

    // Step 3: Ring animations
    ringScale1.value = withDelay(200, withTiming(2.5, { duration: 700, easing: Easing.out(Easing.cubic) }));
    ringOpacity1.value = withDelay(200, withTiming(0, { duration: 700 }));
    ringScale2.value = withDelay(350, withTiming(3, { duration: 800, easing: Easing.out(Easing.cubic) }));
    ringOpacity2.value = withDelay(350, withTiming(0, { duration: 800 }));

    // Step 4: Tagline slides up
    taglineOpacity.value = withDelay(550, withTiming(1, { duration: 400 }));
    taglineY.value = withDelay(550, withSpring(0, { damping: 18, stiffness: 120 }));

    // Step 5: Dots appear
    dotsOpacity.value = withDelay(800, withTiming(1, { duration: 300 }));

    // Step 6: Fade out screen after 1.6s total
    screenOpacity.value = withDelay(
      1600,
      withTiming(0, { duration: 400, easing: Easing.inOut(Easing.ease) }, (finished) => {
        if (finished) runOnJS(onFinished)();
      })
    );
  }, []);

  const logoAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(logoGlow.value, [0, 0.5, 1], [0, 0.6, 0.3]),
    transform: [{ scale: interpolate(logoGlow.value, [0, 1], [0.8, 1.3]) }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale1.value }],
    opacity: ringOpacity1.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale2.value }],
    opacity: ringOpacity2.value,
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));

  const dotsStyle = useAnimatedStyle(() => ({
    opacity: dotsOpacity.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View style={[styles.root, containerStyle, { pointerEvents: 'none' }]}>
      <LinearGradient
        colors={['#1A0A00', '#2D1000', '#FF4500', '#FF6B00']}
        locations={[0, 0.3, 0.75, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Decorative ring pulses */}
      <Animated.View style={[styles.ring, ring1Style]} />
      <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />

      {/* Glow behind logo */}
      <Animated.View style={[styles.glow, glowStyle]} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, logoAnimStyle]}>
        <View style={styles.logoInner}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.icon}
            contentFit="contain"
          />
        </View>
      </Animated.View>

      {/* App name */}
      <Animated.View style={[styles.nameRow, logoAnimStyle]}>
        <Text style={styles.appNameEat}>Eat</Text>
        <Text style={styles.appNameDash}>-</Text>
        <Text style={styles.appNameEasy}>Easy</Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.View style={taglineStyle}>
        <Text style={styles.tagline}>Authentic Maharashtrian Food</Text>
        <Text style={styles.taglineSub}>Delivered to Your Door</Text>
      </Animated.View>

      {/* Loading dots */}
      <Animated.View style={[styles.dotsRow, dotsStyle]}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, i === 1 && styles.dotLarge]} />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  ring: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 0, 0.6)',
  },
  ring2: {
    borderColor: 'rgba(255, 150, 50, 0.4)',
  },
  glow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FF6B00',
    opacity: 0.25,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoInner: {
    width: 110,
    height: 110,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },
  icon: {
    width: 80,
    height: 80,
    borderRadius: 20,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  appNameEat: {
    fontFamily: 'Inter_700Bold',
    fontSize: 42,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  appNameDash: {
    fontFamily: 'Inter_400Regular',
    fontSize: 42,
    color: 'rgba(255,255,255,0.7)',
    marginHorizontal: 2,
  },
  appNameEasy: {
    fontFamily: 'Inter_700Bold',
    fontSize: 42,
    color: '#FFD700',
    letterSpacing: 1,
  },
  tagline: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  taglineSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 48,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotLarge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B00',
  },
});
