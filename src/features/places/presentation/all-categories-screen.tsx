import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/layout/app-screen';
import { AppText } from '@/components/ui/app-text';
import { designTokens } from '@/shared/design-system/tokens';
import { usePlaces } from '@/providers/places-provider';
import type { PlaceCategory } from '@/features/places/domain/place';

type CategoryCard = { category: PlaceCategory; label: string; icon: SymbolViewProps['name']; tint: string };
const groups: { title: string; items: CategoryCard[] }[] = [
  { title: 'EVERYDAY', items: [
    { category: 'Pharmacy', label: 'Pharmacy', icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' }, tint: '#24816E' },
    { category: 'Grocery', label: 'Grocery', icon: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }, tint: '#438A35' },
    { category: 'Salons', label: 'Salons', icon: { ios: 'scissors', android: 'content_cut', web: 'content_cut' }, tint: '#B4467A' },
    { category: 'Markets', label: 'Markets', icon: { ios: 'storefront', android: 'storefront', web: 'storefront' }, tint: '#C26A12' },
    { category: 'Mobile repair', label: 'Mobile repair', icon: { ios: 'iphone.gen3', android: 'phone_android', web: 'phone_android' }, tint: '#3B5BCC' },
  ] },
  { title: 'FOOD & DRINK', items: [
    { category: 'Cafés', label: 'Cafés', icon: { ios: 'cup.and.saucer', android: 'coffee', web: 'coffee' }, tint: '#9A5B2E' },
    { category: 'Restaurants', label: 'Restaurants', icon: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }, tint: '#B5432A' },
  ] },
  { title: 'ACTIVE & OUTDOORS', items: [
    { category: 'Gyms', label: 'Gyms', icon: { ios: 'dumbbell', android: 'fitness_center', web: 'fitness_center' }, tint: '#C2362E' },
    { category: 'Parks', label: 'Parks', icon: { ios: 'tree', android: 'park', web: 'park' }, tint: '#2E7D4F' },
  ] },
  { title: 'GOING OUT', items: [
    { category: 'club', label: 'Clubs', icon: { ios: 'music.note', android: 'music_note', web: 'music_note' }, tint: '#7A3FC2' },
    { category: 'Malls', label: 'Malls', icon: { ios: 'bag', android: 'local_mall', web: 'local_mall' }, tint: '#2C6E9E' },
    { category: 'Things to do', label: 'Things to do', icon: { ios: 'ticket', android: 'local_activity', web: 'local_activity' }, tint: '#7C4DCC' },
  ] },
];

export default function AllCategoriesScreen({ onBack, onCategoryPress }: { onBack?: () => void; onCategoryPress?: (category: PlaceCategory) => void }) {
  const { places } = usePlaces();
  const back = onBack ?? (() => router.back());
  const openCategory = onCategoryPress ?? ((category: PlaceCategory) => router.push({ pathname: '/explore', params: { category } }));

  return <AppScreen backgroundColor={designTokens.color.surfaceSubtle} contentStyle={styles.page}>
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to Home" onPress={back} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} tintColor={designTokens.color.ink} size={22} />
      </Pressable>
      <AppText accessibilityRole="header" style={styles.title}>All categories</AppText>
      <View style={styles.headerSpacer} />
    </View>
    <ScrollView contentContainerStyle={styles.groups} showsVerticalScrollIndicator={false}>
      {groups.map((group) => <View key={group.title} style={styles.group}>
        <AppText style={styles.groupTitle}>{group.title}</AppText>
        <View style={styles.grid}>
          {group.items.map((item) => {
            const count = places.filter((place) => place.category === item.category).length;
            return <Pressable key={item.category} accessibilityRole="button" accessibilityLabel={item.label} accessibilityHint={`Shows ${item.label} places in Explore.`} onPress={() => openCategory(item.category)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <View style={[styles.iconTile, { backgroundColor: `${item.tint}1A` }]}><SymbolView name={item.icon} tintColor={item.tint} size={24} /></View>
              <View style={styles.cardCopy}><AppText numberOfLines={1} style={styles.cardName}>{item.label}</AppText><AppText style={styles.count}>{count} in demo</AppText></View>
            </Pressable>;
          })}
        </View>
      </View>)}
    </ScrollView>
  </AppScreen>;
}

const styles = StyleSheet.create({
  page: { paddingTop: 4, paddingBottom: 96 },
  header: { width: '100%', height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { position: 'absolute', left: 44, right: 44, textAlign: 'center', color: designTokens.color.ink, fontSize: 20, lineHeight: 26, fontWeight: '700' },
  headerSpacer: { width: 44 },
  groups: { width: '100%', gap: 24, paddingBottom: 28 },
  group: { width: '100%', gap: 8 },
  groupTitle: { color: designTokens.color.textMuted, fontSize: 12.5, lineHeight: 16, fontWeight: '600', letterSpacing: 1.2, marginBottom: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  card: { width: '48.5%', minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: designTokens.color.surface, borderWidth: 1, borderColor: designTokens.color.borderStrong, transform: [{ scale: 1 }] },
  iconTile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardCopy: { flex: 1, minWidth: 0, gap: 4 },
  cardName: { color: designTokens.color.ink, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  count: { color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 17 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.97 }] },
});
