import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ExpoLocation from 'expo-location';

export type SavedAddress = {
  id: string;
  label: string;       // e.g. "Home", "Work", "Other"
  full: string;        // Full address string
  city: string;
  state: string;
};

export type LocationState = {
  city: string;
  state: string;
  displayName: string; // e.g. "Mumbai, Maharashtra"
};

type LocationContextType = {
  location: LocationState;
  savedAddresses: SavedAddress[];
  setLocation: (loc: LocationState) => Promise<void>;
  detectCurrentLocation: () => Promise<{ success: boolean; error?: string }>;
  saveAddress: (addr: Omit<SavedAddress, 'id'>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  isDetecting: boolean;
};

const DEFAULT_LOCATION: LocationState = {
  city: 'Pune',
  state: 'Maharashtra',
  displayName: 'Pune, Maharashtra',
};

const LOC_KEY = 'eat_easy_location';
const ADDRS_KEY = 'eat_easy_saved_addresses';

const LocationContext = createContext<LocationContextType | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocationState] = useState<LocationState>(DEFAULT_LOCATION);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const [locRaw, addrsRaw] = await Promise.all([
        AsyncStorage.getItem(LOC_KEY),
        AsyncStorage.getItem(ADDRS_KEY),
      ]);
      if (locRaw) setLocationState(JSON.parse(locRaw));
      if (addrsRaw) setSavedAddresses(JSON.parse(addrsRaw));
    } catch {}
  }

  async function setLocation(loc: LocationState) {
    setLocationState(loc);
    await AsyncStorage.setItem(LOC_KEY, JSON.stringify(loc));
  }

  async function detectCurrentLocation() {
    setIsDetecting(true);
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setIsDetecting(false);
        return { success: false, error: 'Location permission denied' };
      }
      const pos = await ExpoLocation.getCurrentPositionAsync({ accuracy: ExpoLocation.Accuracy.Balanced });
      const [geo] = await ExpoLocation.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (geo) {
        const city = geo.city ?? geo.subregion ?? geo.district ?? 'Unknown';
        const state = geo.region ?? 'Unknown';
        const loc: LocationState = { city, state, displayName: `${city}, ${state}` };
        await setLocation(loc);
        setIsDetecting(false);
        return { success: true };
      }
      setIsDetecting(false);
      return { success: false, error: 'Could not determine location' };
    } catch (e: any) {
      setIsDetecting(false);
      return { success: false, error: e?.message ?? 'Location error' };
    }
  }

  async function saveAddress(addr: Omit<SavedAddress, 'id'>) {
    const newAddr: SavedAddress = { ...addr, id: `addr_${Date.now()}` };
    const updated = [...savedAddresses, newAddr];
    setSavedAddresses(updated);
    await AsyncStorage.setItem(ADDRS_KEY, JSON.stringify(updated));
  }

  async function removeAddress(id: string) {
    const updated = savedAddresses.filter(a => a.id !== id);
    setSavedAddresses(updated);
    await AsyncStorage.setItem(ADDRS_KEY, JSON.stringify(updated));
  }

  return (
    <LocationContext.Provider value={{ location, savedAddresses, setLocation, detectCurrentLocation, saveAddress, removeAddress, isDetecting }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be inside LocationProvider');
  return ctx;
}
