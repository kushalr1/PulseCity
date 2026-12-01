import { router, useLocalSearchParams } from 'expo-router';
import MapView, { Marker, UrlTile, type Region } from 'react-native-maps';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { AppText } from '@/components/ui/app-text';
import { CategoryChip } from '@/components/ui/category-chip';
import { colors } from '@/constants/theme';
import { getAreaCoordinates, gurugramAreaOptions } from '@/features/location/area-options';
import { placeCategories, type PlaceCategory } from '@/features/places/domain/place';
import { hospitalDirectionsUrl } from '@/features/places/application/hospital-directions';
import { usePlaces } from '@/providers/places-provider';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';
import { getSavedMapRegion, regionForZoom, saveMapRegion } from '../application/map-camera-state';
import { openInMapZoom } from '../application/map-zoom';
import { mapAppearance } from '../application/map-appearance';

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function regionContains(region: Region, latitude: number, longitude: number) {
  return Math.abs(region.latitude - latitude) <= region.latitudeDelta / 2
    && Math.abs(region.longitude - longitude) <= region.longitudeDelta / 2;
}

function regionForSelectedArea(areaName: string | undefined, places: ReturnType<typeof usePlaces>['places']) {
  if (!areaName) return null;
  const areaAliases: Record<string, string> = {
    s29: 'Sector 29',
    cyber: 'Cyber City',
    old: 'Old Gurugram',
  };
  const normalizedAreaName = areaAliases[areaName.toLocaleLowerCase()] ?? areaName;
  const option = gurugramAreaOptions.find((item) => item.name.toLocaleLowerCase() === normalizedAreaName.toLocaleLowerCase());
  if (option) return regionForZoom(option.latitude, option.longitude, openInMapZoom('area'));
  const matchingPlace = places.find((place) => place.id === areaName.toLocaleLowerCase() || place.name.toLocaleLowerCase().includes(normalizedAreaName.toLocaleLowerCase()) || place.neighborhood.toLocaleLowerCase() === normalizedAreaName.toLocaleLowerCase());
  return matchingPlace
    ? regionForZoom(matchingPlace.latitude, matchingPlace.longitude, openInMapZoom('area'))
    : null;
}

export default function MapDiscoveryScreen() {
  const params = useLocalSearchParams<{ query?: string; category?: string; placeId?: string; area?: string }>();
  const { places } = usePlaces();
  const { state } = useAppBootstrap();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const userPanStarted = useRef(false);
  const lastRegion = useRef<Region | null>(getSavedMapRegion());
  const initialArea = getAreaCoordinates(state?.selectedArea ?? { name: 'Sector 29', city: 'Gurugram' });
  const initialRegion = useMemo(
    () => getSavedMapRegion() ?? regionForZoom(initialArea.latitude, initialArea.longitude, 14),
    // Initial map camera is deliberately uncontrolled; later location/category renders must not move it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [category, setCategory] = useState<PlaceCategory>(
    (placeCategories as readonly string[]).includes(params.category ?? '') ? params.category as PlaceCategory : 'All',
  );
  const [query, setQuery] = useState(params.query ?? '');
  const [selection, setSelection] = useState<{ targetKey: string; placeId: string | null } | null>(null);
  const [hasUserPanned, setHasUserPanned] = useState(false);
  const [searchedRegion, setSearchedRegion] = useState<Region | null>(null);
  const handledTarget = useRef('');
  const routeTargetKey = `${params.placeId ?? ''}:${params.area ?? ''}`;
  const selectedPlaceId = selection?.targetKey === routeTargetKey ? selection.placeId : params.placeId ?? null;
  const selectedPlace = places.find((place) => place.id === selectedPlaceId) ?? null;

  useEffect(() => {
    const targetKey = `${params.placeId ?? ''}:${params.area ?? ''}`;
    if (!targetKey.replace(':', '') || handledTarget.current === targetKey) return;

    const placeTarget = params.placeId ? places.find((place) => place.id === params.placeId) : undefined;
    const targetRegion = placeTarget
      ? regionForZoom(placeTarget.latitude, placeTarget.longitude, openInMapZoom('landmark'))
      : regionForSelectedArea(params.area, places) ?? (params.area ? regionForZoom(initialArea.latitude, initialArea.longitude, openInMapZoom('area')) : null);
    if (!targetRegion) return;
    handledTarget.current = targetKey;
    lastRegion.current = targetRegion;
    saveMapRegion(targetRegion);
    mapRef.current?.animateToRegion(targetRegion, 500);
  }, [initialArea.latitude, initialArea.longitude, params.area, params.placeId, places]);

  const mapPlaces = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return places.filter((place) => {
      if (place.category === 'Hospitals') return false;
      if (category !== 'All' && place.category !== category) return false;
      if (normalizedQuery && !`${place.name} ${place.category} ${place.neighborhood}`.toLocaleLowerCase().includes(normalizedQuery)) return false;
      if (searchedRegion && !regionContains(searchedRegion, place.latitude, place.longitude)) return false;
      return true;
    });
  }, [category, places, query, searchedRegion]);

  const onRegionChangeComplete = (region: Region) => {
    lastRegion.current = region;
    saveMapRegion(region);
    if (userPanStarted.current) {
      userPanStarted.current = false;
      setHasUserPanned(true);
    }
  };

  const openPlace = (id: string) => router.push({ pathname: '/place/[id]', params: { id } });

  const startDirections = async () => {
    if (!selectedPlace || selectedPlace.kind !== 'landmark') return;
    const queryText = `${selectedPlace.name}, Gurugram`;
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    await Linking.openURL(hospitalDirectionsUrl(platform, queryText));
  };

  const openInMap = () => {
    if (!selectedPlace) return;
    const targetRegion = regionForZoom(
      selectedPlace.latitude,
      selectedPlace.longitude,
      openInMapZoom(selectedPlace.kind === 'landmark' ? 'landmark' : 'area'),
    );
    lastRegion.current = targetRegion;
    saveMapRegion(targetRegion);
    mapRef.current?.animateToRegion(targetRegion, 500);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      {Platform.OS === 'web' ? (
        <View style={styles.webFallback}><AppText style={styles.title}>Map is available in the mobile app.</AppText></View>
      ) : (
        <View style={styles.mapRoot}>
          <MapView
            ref={mapRef}
            style={[StyleSheet.absoluteFill, { backgroundColor: mapAppearance.canvas }]}
            initialRegion={initialRegion}
            mapType="none"
            userInterfaceStyle={mapAppearance.userInterfaceStyle}
            scrollEnabled
            zoomEnabled
            rotateEnabled
            pitchEnabled
            moveOnMarkerPress={false}
            toolbarEnabled={false}
            onPanDrag={() => { userPanStarted.current = true; }}
            onRegionChangeComplete={onRegionChangeComplete}
            testID="map-discovery-view"
          >
            <UrlTile
              urlTemplate={OSM_TILE_URL}
              maximumZ={19}
              tileSize={256}
              shouldReplaceMapContent={Platform.OS === 'ios'}
              zIndex={-1}
            />
            {mapPlaces.map((place) => (
              <Marker
                key={place.id}
                coordinate={{ latitude: place.latitude, longitude: place.longitude }}
                title={place.name}
                description={place.kind === 'demo' ? 'Demo listing' : `${place.neighborhood} · Gurugram`}
                onPress={() => setSelection({ targetKey: routeTargetKey, placeId: place.id })}
                tracksViewChanges={false}
              >
                <View style={[styles.marker, place.kind === 'demo' && styles.demoMarker, selectedPlaceId === place.id && styles.selectedMarker]}>
                  <View style={styles.markerDot} />
                </View>
              </Marker>
            ))}
          </MapView>

          <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            <View style={[styles.topControls, { paddingTop: 8 }]}>
              <View style={styles.searchBox}>
                <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={colors.textMuted} size={18} />
                <TextInput value={query} onChangeText={setQuery} placeholder="Search Gurugram places" placeholderTextColor={colors.textMuted} style={styles.searchInput} returnKeyType="search" accessibilityLabel="Search map places" />
                {query ? <Pressable accessibilityRole="button" accessibilityLabel="Clear map search" hitSlop={8} onPress={() => setQuery('')}><AppText style={styles.clear}>×</AppText></Pressable> : null}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories} keyboardShouldPersistTaps="handled">
                {placeCategories.map((item) => <CategoryChip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />)}
              </ScrollView>
            </View>

            {hasUserPanned ? (
              <Pressable accessibilityRole="button" onPress={() => { setSearchedRegion(lastRegion.current); setHasUserPanned(false); }} style={[styles.searchAreaButton, { top: insets.top + 102 }]}>
                <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} tintColor={colors.text} size={16} />
                <AppText style={styles.searchAreaText}>Search this area</AppText>
              </Pressable>
            ) : null}

            <View pointerEvents="none" style={[styles.attribution, { bottom: insets.bottom + (selectedPlace ? 226 : 98) }]}>
              <AppText style={styles.attributionText}>© OpenStreetMap contributors</AppText>
            </View>

            {selectedPlace ? (
              <View style={[styles.placeSheet, { bottom: insets.bottom + 14 }]}>
                <View style={styles.sheetHeader}>
                  <View style={styles.sheetCopy}>
                    <AppText style={styles.placeCategory}>{selectedPlace.category.toUpperCase()}</AppText>
                    <AppText style={styles.placeName} numberOfLines={1}>{selectedPlace.name}</AppText>
                    <AppText style={styles.placeArea} numberOfLines={1}>{selectedPlace.neighborhood} · Gurugram{selectedPlace.kind === 'demo' ? ' · Demo listing' : ' · Real place'}</AppText>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Close place details" onPress={() => setSelection({ targetKey: routeTargetKey, placeId: null })} style={styles.closeButton}><AppText style={styles.closeText}>×</AppText></Pressable>
                </View>
                <View style={styles.sheetActions}>
                  <Pressable accessibilityRole="button" onPress={() => openPlace(selectedPlace.id)} style={styles.secondaryAction}><AppText style={styles.secondaryActionText}>Details</AppText></Pressable>
                  {selectedPlace.kind === 'landmark' ? (
                    <Pressable accessibilityRole="button" onPress={() => { void startDirections(); }} style={styles.primaryAction}><AppText style={styles.primaryActionText}>Directions</AppText></Pressable>
                  ) : (
                    <View style={styles.noAddress}><AppText style={styles.noAddressText}>No real address · Directions unavailable</AppText></View>
                  )}
                  <Pressable accessibilityRole="button" accessibilityLabel="Open in Map at place" onPress={openInMap} style={styles.zoomAction}><SymbolView name={{ ios: 'scope', android: 'my_location', web: 'my_location' }} tintColor={colors.text} size={18} /></Pressable>
                </View>
              </View>
            ) : (
              <View style={[styles.resultsPill, { bottom: insets.bottom + 14 }]} pointerEvents="none">
                <AppText style={styles.resultsText}>{category === 'Hospitals' ? 'Verified hospitals have no map coordinates yet' : searchedRegion ? `${mapPlaces.length} demo places in this area` : `${mapPlaces.length} mapped Gurugram places`}</AppText>
              </View>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#E9EEF1' },
  mapRoot: { flex: 1, backgroundColor: colors.background },
  webFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  topControls: { position: 'absolute', top: 0, left: 12, right: 12, gap: 10 },
  searchBox: { minHeight: 48, backgroundColor: colors.surface, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  searchInput: { flex: 1, minHeight: 44, color: colors.text, fontSize: 16, paddingVertical: 0 },
  clear: { minWidth: 28, minHeight: 28, color: colors.textMuted, textAlign: 'center', textAlignVertical: 'center', fontSize: 22 },
  categories: { gap: 8, paddingRight: 4 },
  marker: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.mint, borderWidth: 2, borderColor: 'white', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  demoMarker: { backgroundColor: '#D89643' },
  selectedMarker: { transform: [{ scale: 1.2 }], borderColor: colors.text },
  markerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'white' },
  searchAreaButton: { position: 'absolute', alignSelf: 'center', minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  searchAreaText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  attribution: { position: 'absolute', right: 8, paddingHorizontal: 6, paddingVertical: 3, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 4 },
  attributionText: { color: '#30343B', fontSize: 11 },
  resultsPill: { position: 'absolute', alignSelf: 'center', minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.96)', borderWidth: 1, borderColor: colors.border },
  resultsText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  placeSheet: { position: 'absolute', left: 12, right: 12, padding: 14, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 8, gap: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  sheetCopy: { flex: 1, gap: 3 },
  placeCategory: { color: colors.mint, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  placeName: { color: colors.text, fontSize: 18, fontWeight: '700' },
  placeArea: { color: colors.textMuted, fontSize: 13 },
  closeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  closeText: { color: colors.text, fontSize: 24, lineHeight: 27 },
  sheetActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondaryAction: { minHeight: 44, minWidth: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.background, paddingHorizontal: 12 },
  secondaryActionText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  primaryAction: { minHeight: 44, flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.mint, paddingHorizontal: 12 },
  primaryActionText: { color: 'white', fontSize: 14, fontWeight: '700' },
  noAddress: { minHeight: 44, flex: 1, justifyContent: 'center', borderRadius: 14, paddingHorizontal: 10, backgroundColor: colors.background },
  noAddressText: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
  zoomAction: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
