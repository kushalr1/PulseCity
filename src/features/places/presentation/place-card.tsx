import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppText } from '@/components/ui/app-text';

import { colors } from '@/constants/theme';
import { designTokens } from '@/shared/design-system/tokens';
import type { Place } from '@/features/places/domain/place';
import { placeCategoryLabel } from '@/features/places/domain/place';
import { usePlaces } from '@/providers/places-provider';
import { SaveButton } from '@/components/ui/save-button';
import { PlaceIllustration } from './place-illustration';

export function PlaceCard({ place, onPress, horizontal = false, variant = 'default', distanceLabel }: { place: Place; onPress: () => void; horizontal?: boolean; variant?: 'default' | 'explore'; distanceLabel?: string }) {
  const { isSaved, toggleSaved } = usePlaces();
  const explore = variant === 'explore';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, horizontal && styles.horizontalCard, explore && styles.exploreCard, pressed && styles.pressed]}>
      <View style={[styles.imageFrame, horizontal && styles.horizontalImage, explore && styles.exploreImage]}>
        <PlaceIllustration place={place} hero={explore} />
        {!explore ? <View style={styles.categoryPill}><AppText style={styles.categoryText}>{place.category.toUpperCase()}</AppText></View> : null}
        {!explore ? <View style={styles.save}><SaveButton saved={isSaved(place.id)} onPress={() => toggleSaved(place.id)} /></View> : null}
      </View>
      <View style={[styles.info, explore && styles.exploreInfo]}>
        <AppText style={[styles.name, explore && styles.exploreName]} numberOfLines={1}>{place.name}</AppText>
        {explore ? <>
          <AppText style={styles.exploreCategory} numberOfLines={1}>{placeCategoryLabel(place.category)} · {place.neighborhood}</AppText>
          <View style={styles.exploreMetaRow}>
            {distanceLabel ? <View style={styles.distanceItem}><SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={designTokens.color.textMuted} size={14} /><AppText style={styles.exploreMeta} numberOfLines={1}>{distanceLabel}</AppText></View> : null}
            {place.highlights[0] ? <AppText style={styles.exploreMeta} numberOfLines={1}>{place.highlights[0]}</AppText> : null}
          </View>
        </> : <>
          <AppText style={styles.tagline} numberOfLines={1}>{place.tagline}</AppText>
          <AppText style={styles.meta}>{place.neighborhood} · {place.city}</AppText>
        </>}
      </View>
      {explore ? <View style={styles.exploreSave}><SaveButton appearance="light" saved={isSaved(place.id)} onPress={() => toggleSaved(place.id)} /></View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 278, backgroundColor: colors.surface, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  horizontalCard: { width: '100%', flexDirection: 'row', alignItems: 'center', minHeight: 126 },
  exploreCard: { width: '100%', minHeight: 102, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 20, backgroundColor: designTokens.color.white, borderColor: designTokens.color.border, overflow: 'hidden' },
  imageFrame: { height: 174, position: 'relative', overflow: 'hidden', backgroundColor: colors.surfaceRaised },
  horizontalImage: { width: 112, height: 126, flexShrink: 0 },
  exploreImage: { width: 84, height: 84, minHeight: 84, flexShrink: 0, borderRadius: 12, backgroundColor: designTokens.color.surfaceMuted },
  categoryPill: { position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(16,16,32,0.78)', paddingVertical: 6, paddingHorizontal: 9, borderRadius: 14 },
  categoryText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  save: { position: 'absolute', top: 9, right: 9 },
  info: { paddingHorizontal: 16, paddingVertical: 14, flex: 1, gap: 7 },
  exploreInfo: { paddingHorizontal: 0, paddingVertical: 4, paddingRight: 36, gap: 3 },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  exploreName: { color: designTokens.color.ink, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  exploreCategory: { color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 17 },
  exploreMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 18 },
  distanceItem: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
  exploreMeta: { color: designTokens.color.textSecondary, fontSize: 12, lineHeight: 16, flexShrink: 1 },
  exploreSave: { position: 'absolute', top: 8, right: 8 },
  tagline: { color: colors.textMuted, fontSize: 12 },
  meta: { color: colors.textMuted, fontSize: 10, fontWeight: '500', marginTop: 3 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
