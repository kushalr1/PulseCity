import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { AppText } from '@/components/ui/app-text';
import { AppScreen } from '@/components/layout/app-screen';
import { CategoryChip } from '@/components/ui/category-chip';
import { EmptyState } from '@/components/ui/empty-state';
import { designTokens } from '@/shared/design-system/tokens';
import { eventDateLabel, homeEvents } from '@/features/home/domain/home-events';
import { homeCollections, type HomeCollection } from '@/features/home/domain/home-collections';
import { collectionIllustrations } from '@/features/home/presentation/home-illustration-assets';
import { AreaPickerSheet } from '@/features/location/area-picker-sheet';
import { gurugramAreaOptions, getAreaCoordinates } from '@/features/location/area-options';
import { requestCurrentLocation } from '@/features/location/current-location';
import { verifiedHospitals } from '@/data/verified-hospitals';
import { searchHospitals } from '@/features/places/application/hospital-search';
import { rankPlaces, selectSearchEvents } from '@/features/places/application/explore-search';
import { placeCategories, placeCategoryLabel, type Place, type PlaceCategory } from '@/features/places/domain/place';
import { PlaceCard } from '@/features/places/presentation/place-card';
import { HospitalResultCard } from '@/features/places/presentation/hospital-result-card';
import { usePlaces } from '@/providers/places-provider';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';

const palette = designTokens.color;
type CategoryIcon = NonNullable<SymbolViewProps['name']>;

const categoryIcons: Partial<Record<PlaceCategory, CategoryIcon>> = {
  Pharmacy: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  Grocery: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  'Cafés': { ios: 'cup.and.saucer', android: 'coffee', web: 'coffee' },
  Salons: { ios: 'scissors', android: 'content_cut', web: 'content_cut' },
  Markets: { ios: 'storefront', android: 'storefront', web: 'storefront' },
  'Mobile repair': { ios: 'iphone.gen3', android: 'phone_android', web: 'phone_android' },
  Gyms: { ios: 'dumbbell', android: 'fitness_center', web: 'fitness_center' },
  Parks: { ios: 'tree', android: 'park', web: 'park' },
  Restaurants: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  Malls: { ios: 'bag', android: 'local_mall', web: 'local_mall' },
  'Things to do': { ios: 'ticket', android: 'local_activity', web: 'local_activity' },
  club: { ios: 'music.note', android: 'music_note', web: 'music_note' },
  Hospitals: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  'Clinics & Doctors': { ios: 'stethoscope', android: 'medical_services', web: 'medical_services' },
  'Diagnostic Labs': { ios: 'testtube.2', android: 'science', web: 'science' },
  'Pet Clinics': { ios: 'pawprint.fill', android: 'pets', web: 'pets' },
};

const popularSearches = ['pharmacy near me', 'kirana', 'coffee', 'phone repair', 'saloon', 'parks'];
const exploreCategories: PlaceCategory[] = [...placeCategories.slice(0, 10), 'club', ...placeCategories.slice(10)];
const collectionOrder = ['first-weekend', 'beyond-cyberhub', 'laptop-band', 'coffee-conv', 'touch-grass'];
const exploreCollections = collectionOrder.flatMap((id) => {
  const collection = homeCollections.find((item) => item.id === id);
  return collection ? [collection] : [];
});

type ExploreScreenProps = {
  onPlacePress: (id: string) => void;
  onEventsPress?: (query: string) => void;
  onMapPress?: (query: string) => void;
  onSurprisePress?: () => void;
};

export default function ExploreScreen({ onPlacePress, onEventsPress = () => undefined, onMapPress = () => undefined, onSurprisePress = () => undefined }: ExploreScreenProps) {
  const { places, loading } = usePlaces();
  const { state: bootstrapState, updateState } = useAppBootstrap();
  const params = useLocalSearchParams<{ focus?: string; category?: string; entry?: string; query?: string }>();
  const input = useRef<React.ElementRef<typeof TextInput>>(null);
  const requestedCategory = (placeCategories as readonly string[]).includes(params.category ?? '') || params.category === 'club' ? params.category as PlaceCategory : 'All';
  const requestedQuery = params.focus === '1' || requestedCategory !== 'All' ? '' : params.query ?? '';
  const routeKey = `${params.category ?? ''}:${params.focus ?? ''}:${params.entry ?? ''}:${params.query ?? ''}`;
  const [lastRouteKey, setLastRouteKey] = useState(routeKey);
  const [category, setCategory] = useState<PlaceCategory>(requestedCategory);
  const [query, setQuery] = useState(requestedQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<HomeCollection | null>(null);
  const [areaPickerVisible, setAreaPickerVisible] = useState(false);
  const [areaPickerMessage, setAreaPickerMessage] = useState<string | undefined>();
  const [comingSoon, setComingSoon] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const selectedArea = bootstrapState?.selectedArea ?? { name: 'Sector 29', city: 'Gurugram' };
  if (routeKey !== lastRouteKey) {
    setLastRouteKey(routeKey);
    setCategory(requestedCategory);
    setQuery(requestedQuery);
  }
  useEffect(() => {
    if (params.focus === '1') {
      const timer = setTimeout(() => input.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
  }, [params.focus]);
  const resultMode = selectedCollection !== null || query.trim().length > 0 || category !== 'All';
  const normalizedQuery = query.replace(/\bnear me\b/gi, '').trim();
  const filteredPlaces = useMemo(() => rankPlaces(normalizedQuery, places).filter((place) =>
    (category === 'All' || place.category === category)
    && (!selectedCollection || selectedCollection.placeIds.includes(place.id))), [places, category, normalizedQuery, selectedCollection]);
  const matchingHospitals = useMemo(() => !selectedCollection && (category === 'All' || category === 'Hospitals') ? searchHospitals(normalizedQuery, verifiedHospitals) : [], [category, normalizedQuery, selectedCollection]);
  const matchingEvents = useMemo(() => !selectedCollection && query.trim() ? selectSearchEvents(query, homeEvents, 3) : [], [query, selectedCollection]);
  const resultCount = filteredPlaces.length + matchingHospitals.length;

  const openAreaPicker = () => {
    setAreaPickerMessage(undefined);
    setComingSoon(false);
    setAreaPickerVisible(true);
  };
  const requestLocation = () => {
    if (locationLoading) return;
    setLocationLoading(true);
    setAreaPickerMessage(undefined);
    void requestCurrentLocation().then((result) => {
      if (result.status === 'located') {
        void updateState({ selectedArea: result.area });
        setAreaPickerVisible(false);
      } else if (result.status === 'outside-coverage') {
        setComingSoon(true);
      } else if (result.status === 'permission-denied') {
        setAreaPickerMessage(`Location permission is off. Keeping ${selectedArea.name}; distances are approximate.`);
      } else {
        setAreaPickerMessage(`Could not get your location. Keeping ${selectedArea.name}; distances are approximate.`);
      }
    }).finally(() => setLocationLoading(false));
  };
  const chooseArea = (area: (typeof gurugramAreaOptions)[number]) => {
    void updateState({ selectedArea: { name: area.name, city: area.city, latitude: area.latitude, longitude: area.longitude } });
    setAreaPickerVisible(false);
  };

  return (
    <>
      <AppScreen backgroundColor={palette.surfaceSubtle} contentStyle={styles.content}>
        <View style={styles.header}>
          <AppText accessibilityRole="header" style={styles.title}>Explore</AppText>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Surprise Me" onPress={onSurprisePress} style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
              <SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} tintColor={palette.ink} size={20} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Open Map" onPress={() => onMapPress(query)} style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
              <SymbolView name={{ ios: 'map', android: 'map', web: 'map' }} tintColor={palette.ink} size={20} />
            </Pressable>
          </View>
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel={`Choose area, currently ${selectedArea.name}`} onPress={openAreaPicker} style={styles.location}>
          <SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={palette.textSecondary} size={17} />
          <AppText style={styles.locationText}>Near {selectedArea.name}</AppText>
          <SymbolView name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }} tintColor={palette.textSecondary} size={15} />
        </Pressable>

        <View style={[styles.searchBox, (searchFocused || resultMode) && styles.searchFocused]}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={palette.textSecondary} size={19} />
          <TextInput
            ref={input}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Pharmacy, kirana, coffee, salon..."
            placeholderTextColor={palette.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Search Gurugram places and services"
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => { setQuery(''); input.current?.focus(); }} style={styles.clearButton}>
            <AppText style={styles.clearText}>×</AppText>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories} keyboardShouldPersistTaps="handled">
          {exploreCategories.map((item) => <CategoryChip key={item} label={placeCategoryLabel(item)} icon={categoryIcons[item]} selected={category === item} onPress={() => { setSelectedCollection(null); setCategory(item); setQuery(''); }} />)}
        </ScrollView>

        {resultMode ? <View style={styles.results}>
          {selectedCollection ? <View style={styles.collectionResultsHeader}>
            <AppText style={styles.sectionTitle}>{selectedCollection.subtitle}</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to Explore" onPress={() => { setSelectedCollection(null); setCategory('All'); setQuery(''); }} style={styles.backToExplore}>
              <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} tintColor={palette.teal} size={16} />
              <AppText style={styles.backToExploreText}>Back to Explore</AppText>
            </Pressable>
          </View> : null}
          {loading ? <AppText style={styles.loading}>Loading sample places…</AppText> : null}
          <View style={styles.placeList}>
            {!loading ? filteredPlaces.map((place) => <PlaceCard key={place.id} horizontal variant="explore" place={place} distanceLabel={approximateDistance(place, selectedArea)} onPress={() => onPlacePress(place.id)} />) : null}
          </View>
          <View style={styles.hospitalList}>{matchingHospitals.map((hospital) => <HospitalResultCard key={hospital.id} hospital={hospital} variant="light" />)}</View>
          {matchingEvents.length > 0 ? <View style={styles.eventGroup}>
            <View style={styles.eventHeading}><AppText style={styles.sectionTitle}>Matching events</AppText><Pressable accessibilityRole="button" accessibilityLabel="See all in Events" onPress={() => onEventsPress(query)} style={styles.eventsLink}><AppText style={styles.eventsLinkText}>See all in Events ›</AppText></Pressable></View>
            {matchingEvents.map((event) => <View key={event.id} style={styles.eventRow}><View style={styles.eventCopy}><AppText style={styles.eventName}>{event.title}</AppText><AppText style={styles.eventMeta}>{eventDateLabel(event.daysFromNow)} · {event.time} · {event.venue}</AppText></View><AppText style={styles.demoTag}>Demo</AppText></View>)}
          </View> : null}
          {!loading && resultCount === 0 ? <EmptyState title={category === 'Hospitals' ? 'No verified hospitals found' : 'No places found'} message={matchingEvents.length ? 'No places match this search. Matching events are listed below.' : category === 'Hospitals' ? 'Try another hospital name or clear the search.' : 'Try another search or choose a different category.'} actionLabel="Clear filters" onAction={() => { setQuery(''); setCategory('All'); }} /> : null}
        </View> : <>
          <View style={styles.popularSection}>
            <AppText style={styles.overline}>POPULAR SEARCHES</AppText>
            <View style={styles.popularChips}>
              {popularSearches.map((term) => <Pressable key={term} accessibilityRole="button" onPress={() => { setCategory('All'); setQuery(term); }} style={({ pressed }) => [styles.popularChip, pressed && styles.pressed]}><AppText style={styles.popularText}>{term}</AppText></Pressable>)}
            </View>
          </View>
          <View style={styles.collectionsSection}>
            <AppText style={styles.sectionTitle}>Collections</AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.collectionRail}>
              {exploreCollections.map((collection) => <Pressable key={collection.id} accessibilityRole="button" accessibilityLabel={collection.subtitle.toUpperCase()} onPress={() => { setSelectedCollection(collection); setQuery(''); setCategory('All'); }} style={({ pressed }) => [styles.collectionCard, pressed && styles.pressed]}>
                <Image source={collectionIllustrations[collection.id]} contentFit="cover" style={StyleSheet.absoluteFill} />
                <View style={styles.collectionTitlePlate}><AppText numberOfLines={2} style={styles.collectionTitle}>{collection.subtitle.toUpperCase()}</AppText></View>
              </Pressable>)}
            </ScrollView>
          </View>
        </>}
      </AppScreen>

      <View pointerEvents="none" style={styles.demoOverlay}><View style={styles.demoBadge}><AppText style={styles.demoBadgeText}>Demo data</AppText></View></View>
      <AreaPickerSheet
        visible={areaPickerVisible}
        selectedArea={selectedArea}
        message={locationLoading ? 'Finding your location…' : areaPickerMessage}
        comingSoon={comingSoon}
        onClose={() => { setAreaPickerVisible(false); setComingSoon(false); }}
        onChoose={chooseArea}
        onUseMyLocation={requestLocation}
      />
    </>
  );
}

function approximateDistance(place: Place, area: { name: string; city: string; latitude?: number; longitude?: number }) {
  const hasCoordinates = [place.latitude, place.longitude].every(Number.isFinite);
  if (!hasCoordinates) return undefined;
  const origin = getAreaCoordinates(area);
  const radiusKm = 6371;
  const latitudeDelta = toRadians(place.latitude - origin.latitude);
  const longitudeDelta = toRadians(place.longitude - origin.longitude);
  const originLatitude = toRadians(origin.latitude);
  const placeLatitude = toRadians(place.latitude);
  const arc = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(originLatitude) * Math.cos(placeLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const distance = radiusKm * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
  return `≈ ${distance.toFixed(1)} km`;
}

function toRadians(degrees: number) {
  return degrees * Math.PI / 180;
}

const styles = StyleSheet.create({
  content: { paddingTop: 38, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: palette.ink, fontFamily: 'Syne_700Bold', fontSize: 30, lineHeight: 36, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: palette.white, shadowColor: palette.ink, shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  location: { minHeight: 34, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  locationText: { color: palette.textSecondary, fontSize: 16, fontWeight: '600' },
  searchBox: { height: 54, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 20, paddingHorizontal: 15, borderRadius: 16, borderWidth: 1, borderColor: palette.borderStrong, backgroundColor: palette.white },
  searchFocused: { borderColor: palette.teal, borderWidth: 2, paddingHorizontal: 14 },
  searchInput: { color: palette.ink, fontFamily: 'InterTight_400Regular', fontSize: 16, flex: 1, paddingVertical: 0 },
  clearButton: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: palette.textSecondary, fontSize: 27, lineHeight: 30, fontWeight: '400' },
  categories: { gap: 8, paddingVertical: 12 },
  popularSection: { marginTop: 23, gap: 12 },
  overline: { color: palette.textMuted, fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 1.2 },
  popularChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  popularChip: { minHeight: 34, justifyContent: 'center', borderWidth: 1, borderColor: palette.borderStrong, backgroundColor: palette.white, borderRadius: 22, paddingHorizontal: 13 },
  popularText: { color: palette.textSecondary, fontSize: 14, fontWeight: '600' },
  collectionsSection: { marginTop: 27, gap: 14 },
  sectionTitle: { color: palette.ink, fontFamily: 'Syne_700Bold', fontSize: 22, lineHeight: 28, fontWeight: '700' },
  collectionRail: { gap: 12, paddingRight: 16 },
  collectionCard: { width: 200, height: 230, position: 'relative', overflow: 'hidden', borderRadius: 20, backgroundColor: palette.surfaceMuted },
  collectionTitlePlate: { position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: 72, justifyContent: 'flex-end', paddingHorizontal: 14, paddingBottom: 14, paddingTop: 18, backgroundColor: 'rgba(21,19,27,0.55)' },
  collectionTitle: { color: palette.white, fontSize: 14, lineHeight: 19, fontWeight: '700', letterSpacing: 0.7 },
  results: { gap: 16, paddingTop: 6 },
  collectionResultsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 2 },
  backToExplore: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 4 },
  backToExploreText: { color: palette.teal, fontSize: 13, fontWeight: '700' },
  placeList: { gap: 10 },
  hospitalList: { gap: 10 },
  loading: { color: palette.textMuted, textAlign: 'center', paddingVertical: 24 },
  eventGroup: { marginTop: 8, gap: 10 },
  eventHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eventsLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  eventsLinkText: { color: palette.teal, fontSize: 13, fontWeight: '700' },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 68, padding: 12, borderRadius: 16, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border },
  eventCopy: { flex: 1, gap: 5 },
  eventName: { color: palette.ink, fontSize: 15, fontWeight: '700' },
  eventMeta: { color: palette.textMuted, fontSize: 12 },
  demoTag: { color: palette.teal, fontSize: 11, fontWeight: '700' },
  demoOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'flex-end', alignItems: 'flex-end', paddingRight: 16, paddingBottom: 8 },
  demoBadge: { backgroundColor: palette.demoBackground, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7, shadowColor: palette.ink, shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  demoBadgeText: { color: palette.demoText, fontSize: 11, fontWeight: '800' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
