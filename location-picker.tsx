import React, { useState, useMemo, useCallback } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Pressable,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { useLocation, type SavedAddress } from '@/context/LocationContext';
import { ALL_CITIES, INDIA_STATES } from '@/data/india-locations';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Tab = 'search' | 'saved' | 'browse';

export default function LocationPickerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { location, savedAddresses, setLocation, detectCurrentLocation, saveAddress, removeAddress, isDetecting } = useLocation();

  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveLabel, setSaveLabel] = useState('Home');
  const [saveFull, setSaveFull] = useState('');
  const [pendingCity, setPendingCity] = useState<{ city: string; state: string } | null>(null);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return ALL_CITIES.filter(c => c.display.toLowerCase().includes(q)).slice(0, 20);
  }, [query]);

  const browseCities = useMemo(() => {
    if (!selectedState) return [];
    return INDIA_STATES.find(s => s.name === selectedState)?.cities ?? [];
  }, [selectedState]);

  const handleSelect = useCallback((city: string, state: string) => {
    setLocation({ city, state, displayName: `${city}, ${state}` });
    router.back();
  }, [setLocation]);

  const handleDetect = useCallback(async () => {
    const result = await detectCurrentLocation();
    if (result.success) {
      router.back();
    } else {
      Alert.alert('Location Error', result.error ?? 'Could not detect location. Please select manually.');
    }
  }, [detectCurrentLocation]);

  const handleSaveAddress = useCallback(async () => {
    if (!saveFull.trim()) { Alert.alert('Required', 'Please enter a full address'); return; }
    if (!pendingCity) return;
    await saveAddress({ label: saveLabel, full: saveFull, city: pendingCity.city, state: pendingCity.state });
    setShowSaveModal(false);
    setSaveFull('');
    handleSelect(pendingCity.city, pendingCity.state);
  }, [saveLabel, saveFull, pendingCity, saveAddress, handleSelect]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Feather name="x" size={22} color={colors.text} />
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>Select Location</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Current location indicator */}
        <View style={[styles.currentRow, { backgroundColor: colors.card }]}>
          <Feather name="map-pin" size={16} color={colors.primary} />
          <Text style={[styles.currentText, { color: colors.mutedForeground }]}>
            Current: <Text style={{ color: colors.text, fontFamily: 'Inter_600SemiBold' }}>{location.displayName}</Text>
          </Text>
        </View>

        {/* Detect location button */}
        <Pressable
          onPress={handleDetect}
          disabled={isDetecting}
          style={({ pressed }) => [styles.detectBtn, { backgroundColor: colors.card, opacity: pressed ? 0.7 : 1, borderColor: colors.primary, borderWidth: 1.5 }]}
        >
          {isDetecting
            ? <ActivityIndicator size="small" color={colors.primary} />
            : <Feather name="crosshair" size={18} color={colors.primary} />
          }
          <Text style={[styles.detectText, { color: colors.primary }]}>
            {isDetecting ? 'Detecting...' : 'Use Current Location'}
          </Text>
        </Pressable>

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.muted }]}>
          {(['search', 'saved', 'browse'] as Tab[]).map(t => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && { backgroundColor: colors.card }]}>
              <Text style={[styles.tabText, { color: tab === t ? colors.primary : colors.mutedForeground }]}>
                {t === 'search' ? '🔍 Search' : t === 'saved' ? '⭐ Saved' : '🗺 Browse'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search tab */}
        {tab === 'search' && (
          <View style={{ flex: 1 }}>
            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="search" size={18} color={colors.mutedForeground} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Search city or area..."
                placeholderTextColor={colors.mutedForeground}
                value={query}
                onChangeText={setQuery}
                autoFocus
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')}>
                  <Feather name="x-circle" size={18} color={colors.mutedForeground} />
                </Pressable>
              )}
            </View>
            {query.trim() === '' ? (
              <View style={styles.emptyHint}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  Start typing to search across India
                </Text>
              </View>
            ) : (
              <FlatList
                data={searchResults}
                keyExtractor={item => item.display}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
                renderItem={({ item, index }) => (
                  <Animated.View entering={FadeInDown.delay(index * 30).duration(200)}>
                    <Pressable
                      onPress={() => handleSelect(item.city, item.state)}
                      style={({ pressed }) => [styles.resultRow, { backgroundColor: pressed ? colors.muted : 'transparent', borderBottomColor: colors.border }]}
                    >
                      <Feather name="map-pin" size={16} color={colors.mutedForeground} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.resultCity, { color: colors.text }]}>{item.city}</Text>
                        <Text style={[styles.resultState, { color: colors.mutedForeground }]}>{item.state}</Text>
                      </View>
                      <Feather name="chevron-right" size={16} color={colors.border} />
                    </Pressable>
                  </Animated.View>
                )}
                ListEmptyComponent={
                  <View style={styles.emptyHint}>
                    <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No results for "{query}"</Text>
                  </View>
                }
              />
            )}
          </View>
        )}

        {/* Saved tab */}
        {tab === 'saved' && (
          <FlatList
            data={savedAddresses}
            keyExtractor={a => a.id}
            contentContainerStyle={{ paddingBottom: insets.bottom + 20, paddingHorizontal: 16, paddingTop: 12 }}
            ListEmptyComponent={
              <View style={styles.emptyHint}>
                <Feather name="map" size={40} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground, marginTop: 12 }]}>No saved addresses yet</Text>
                <Text style={[styles.emptySubText, { color: colors.mutedForeground }]}>Save your home or work location for quick access</Text>
              </View>
            }
            renderItem={({ item, index }: { item: SavedAddress; index: number }) => (
              <Animated.View entering={FadeInDown.delay(index * 60).duration(250)} layout={Layout}>
                <Pressable
                  onPress={() => handleSelect(item.city, item.state)}
                  style={({ pressed }) => [styles.savedCard, { backgroundColor: pressed ? colors.muted : colors.card }]}
                >
                  <View style={[styles.savedIcon, { backgroundColor: `${colors.primary}15` }]}>
                    <Feather name={item.label === 'Home' ? 'home' : item.label === 'Work' ? 'briefcase' : 'map-pin'} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.savedLabel, { color: colors.text }]}>{item.label}</Text>
                    <Text style={[styles.savedFull, { color: colors.mutedForeground }]} numberOfLines={2}>{item.full}</Text>
                    <Text style={[styles.savedCity, { color: colors.primary }]}>{item.city}, {item.state}</Text>
                  </View>
                  <Pressable onPress={() => removeAddress(item.id)} hitSlop={8}>
                    <Feather name="trash-2" size={16} color={colors.mutedForeground} />
                  </Pressable>
                </Pressable>
              </Animated.View>
            )}
          />
        )}

        {/* Browse tab */}
        {tab === 'browse' && (
          <View style={{ flex: 1, flexDirection: 'row' }}>
            {/* States list */}
            <FlatList
              data={INDIA_STATES}
              keyExtractor={s => s.name}
              style={[styles.stateList, { borderRightColor: colors.border }]}
              contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => setSelectedState(item.name)}
                  style={[styles.stateRow, selectedState === item.name && { backgroundColor: `${colors.primary}15` }]}
                >
                  <Text style={[styles.stateText, { color: selectedState === item.name ? colors.primary : colors.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
            />
            {/* Cities list */}
            <FlatList
              data={browseCities}
              keyExtractor={c => c}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyHint}>
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Select a state</Text>
                </View>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handleSelect(item, selectedState!)}
                  style={({ pressed }) => [styles.cityRow, { backgroundColor: pressed ? colors.muted : 'transparent', borderBottomColor: colors.border }]}
                >
                  <Text style={[styles.cityText, { color: colors.text }]}>{item}</Text>
                </Pressable>
              )}
            />
          </View>
        )}

        {/* Save address modal */}
        {showSaveModal && (
          <Animated.View entering={FadeInUp.duration(250)} style={[styles.modal, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Save Address</Text>
            <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>{pendingCity?.city}, {pendingCity?.state}</Text>
            <View style={[styles.labelRow]}>
              {['Home', 'Work', 'Other'].map(l => (
                <Pressable key={l} onPress={() => setSaveLabel(l)} style={[styles.labelBtn, { borderColor: saveLabel === l ? colors.primary : colors.border, backgroundColor: saveLabel === l ? `${colors.primary}15` : 'transparent' }]}>
                  <Text style={[styles.labelBtnText, { color: saveLabel === l ? colors.primary : colors.text }]}>{l}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={[styles.addressInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
              placeholder="Full address (house no, street, area)"
              placeholderTextColor={colors.mutedForeground}
              value={saveFull}
              onChangeText={setSaveFull}
              multiline
            />
            <View style={styles.modalBtns}>
              <Pressable onPress={() => { setShowSaveModal(false); handleSelect(pendingCity!.city, pendingCity!.state); }} style={[styles.skipBtn, { borderColor: colors.border }]}>
                <Text style={[styles.skipBtnText, { color: colors.text }]}>Skip</Text>
              </Pressable>
              <Pressable onPress={handleSaveAddress} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.saveBtnText}>Save & Select</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  currentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 12, padding: 12, borderRadius: 10 },
  currentText: { fontFamily: 'Inter_400Regular', fontSize: 13, flex: 1 },
  detectBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 10, padding: 14, borderRadius: 12 },
  detectText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginTop: 14, borderRadius: 10, padding: 4, marginBottom: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  tabText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15 },
  emptyHint: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontFamily: 'Inter_500Medium', fontSize: 15, textAlign: 'center' },
  emptySubText: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', marginTop: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  resultCity: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  resultState: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 1 },
  savedCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: 14, marginBottom: 12 },
  savedIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  savedLabel: { fontFamily: 'Inter_700Bold', fontSize: 15, marginBottom: 2 },
  savedFull: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 18, marginBottom: 3 },
  savedCity: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  stateList: { width: 130, borderRightWidth: 1 },
  stateRow: { paddingHorizontal: 12, paddingVertical: 12 },
  stateText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  cityRow: { paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1 },
  cityText: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  modal: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 16 },
  modalTitle: { fontFamily: 'Inter_700Bold', fontSize: 20, marginBottom: 4 },
  modalSub: { fontFamily: 'Inter_400Regular', fontSize: 14, marginBottom: 16 },
  labelRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  labelBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  labelBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  addressInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontFamily: 'Inter_400Regular', fontSize: 14, minHeight: 80, marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 10 },
  skipBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  skipBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  saveBtn: { flex: 2, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 15 },
});
