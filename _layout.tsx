import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { OrderProvider } from '@/context/OrderContext';
import { LocationProvider } from '@/context/LocationContext';
import { SplashScreenView } from '@/components/SplashScreenView';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Back',
        headerStyle: { backgroundColor: 'transparent' },
        headerShadowVisible: false,
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="food/[id]" options={{ headerShown: false, animation: 'ios_from_right' }} />
      <Stack.Screen name="restaurant/[id]" options={{ headerShown: false, animation: 'ios_from_right' }} />
      <Stack.Screen name="checkout" options={{ title: 'Checkout', headerBackTitle: 'Cart', animation: 'ios_from_right' }} />
      <Stack.Screen name="order-success" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="auth/login" options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="auth/register" options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="location-picker" options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [showCustomSplash, setShowCustomSplash] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      // Hide native splash and show our custom animated one
      SplashScreen.hideAsync().then(() => {
        setShowCustomSplash(true);
      });
    }
  }, [fontsLoaded, fontError]);

  function handleSplashFinished() {
    setShowCustomSplash(false);
    setAppReady(true);
  }

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <LocationProvider>
          <AuthProvider>
            <CartProvider>
              <OrderProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <KeyboardProvider>
                    <RootLayoutNav />
                    {showCustomSplash && (
                      <SplashScreenView onFinished={handleSplashFinished} />
                    )}
                  </KeyboardProvider>
                </GestureHandlerRootView>
              </OrderProvider>
            </CartProvider>
          </AuthProvider>
        </LocationProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
