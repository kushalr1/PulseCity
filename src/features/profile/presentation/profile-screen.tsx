import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import { AppText } from '@/components/ui/app-text';
import { AppScreen } from '@/components/layout/app-screen';
import { designTokens } from '@/shared/design-system/tokens';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';

type Props = { onSignIn: () => void; onSavedPress: () => void; onNotificationsPress: () => void };
const nightSkyline = require('../../../../assets/images/gurugram-skyline-night.png') as number;

export default function ProfileScreen({ onSignIn, onSavedPress, onNotificationsPress }: Props) {
  const { state, updateState } = useAppBootstrap();
  const [appearanceVisible, setAppearanceVisible] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const placesCount = state?.savedPlaces.length ?? 0;
  const eventsCount = state?.savedEvents.length ?? 0;
  const savedCount = placesCount + eventsCount;
  const theme = state?.theme ?? 'city';
  const isSignedIn = state?.demoSignedIn === true;

  const signOut = () => Alert.alert('Sign out of demo mode?', 'Your saved places and events stay on this device.', [
    { text: 'Keep browsing', style: 'cancel' },
    { text: 'Sign out', style: 'destructive', onPress: () => {
      void updateState({ demoSignedIn: false }).then((saved) => setMessage(saved ? undefined : 'Signed out for this session, but could not confirm the change was saved on this device.'));
    } },
  ]);

  return <View style={styles.screen}>
    <AppScreen backgroundColor={designTokens.color.surfaceSubtle} contentStyle={styles.content}>
      <AppText accessibilityRole="header" style={styles.title}>Profile</AppText>
      <View style={styles.hero}>
        <Image source={nightSkyline} contentFit="cover" transition={0} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={styles.heroShade} />
        <AppText style={styles.heroTitle}>{isSignedIn ? 'Your demo profile' : 'Browsing as a guest'}</AppText>
        <AppText style={styles.heroCopy}>{isSignedIn ? 'Your demo session stays on this device. Sign in to post reviews and photos, and keep saves across devices.' : 'Everything works without an account. Sign in to post reviews and photos, and to keep saves across devices.'}</AppText>
        <View style={styles.heroActions}>
          <Pressable accessibilityRole="button" onPress={onSignIn} style={({ pressed }) => [styles.signInButton, pressed && styles.pressed]}><AppText style={styles.signInText}>Sign in</AppText></Pressable>
          <Pressable accessibilityRole="button" onPress={onSignIn} style={({ pressed }) => [styles.createButton, pressed && styles.pressed]}><AppText style={styles.createText}>Create account</AppText></Pressable>
        </View>
      </View>
      <View style={styles.metrics}>
        <Metric value={placesCount} label="Saved places" />
        <Metric value={eventsCount} label="Saved events" />
        <Metric value={0} label="Reviews · 0 photos" />
      </View>
      <AppText style={styles.sectionLabel}>YOUR STUFF</AppText>
      <View style={styles.stuffCard}>
        <Pressable accessibilityRole="button" onPress={onSavedPress} style={styles.stuffRow}>
          <View style={styles.rowIcon}><SymbolView name={{ ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }} tintColor={designTokens.color.textSecondary} size={19} /></View>
          <View style={styles.rowCopy}><AppText style={styles.rowTitle}>Saved places &amp; events</AppText><AppText style={styles.rowSubtitle}>{savedCount} items saved</AppText></View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={designTokens.color.textSecondary} size={17} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={isSignedIn ? () => undefined : onSignIn} style={[styles.stuffRow, styles.rowDivider]}>
          <View style={styles.rowIcon}><SymbolView name={{ ios: 'star', android: 'star_border', web: 'star_border' }} tintColor={designTokens.color.textSecondary} size={19} /></View>
          <View style={styles.rowCopy}><AppText style={styles.rowTitle}>My reviews &amp; photos</AppText><AppText style={styles.rowSubtitle}>None yet</AppText></View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={designTokens.color.textSecondary} size={17} />
        </Pressable>
      </View>

      <AppText style={styles.sectionLabel}>PREFERENCES</AppText>
      <View style={styles.stuffCard}>
        <Pressable accessibilityRole="button" onPress={() => setAppearanceVisible(true)} style={styles.settingRow}>
          <View style={styles.rowCopy}><AppText style={styles.rowTitle}>Appearance</AppText><AppText style={styles.rowSubtitle}>{theme === 'winter' ? 'Winter Wonderland' : 'City World'}</AppText></View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={designTokens.color.textSecondary} size={17} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onNotificationsPress} style={[styles.settingRow, styles.rowDivider]}>
          <View style={styles.rowCopy}><AppText style={styles.rowTitle}>Notifications</AppText><AppText style={styles.rowSubtitle}>Reminders and For you preferences</AppText></View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={designTokens.color.textSecondary} size={17} />
        </Pressable>
        {isSignedIn ? <Pressable accessibilityRole="button" onPress={signOut} style={[styles.settingRow, styles.rowDivider]}><View style={styles.rowCopy}><AppText style={styles.rowTitle}>Sign out</AppText><AppText style={styles.rowSubtitle}>Your saved places and events stay on this device.</AppText></View><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={designTokens.color.textSecondary} size={17} /></Pressable> : null}
      </View>
      {message ? <AppText accessibilityRole="alert" style={styles.message}>{message}</AppText> : null}
    </AppScreen>
    <View pointerEvents="none" style={styles.badge}><AppText style={styles.badgeText}>Demo data</AppText></View>
    <Modal visible={appearanceVisible} transparent animationType="fade" onRequestClose={() => setAppearanceVisible(false)}>
      <View style={styles.modalBackdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close appearance" style={StyleSheet.absoluteFill} onPress={() => setAppearanceVisible(false)} />
        <View accessibilityViewIsModal style={styles.sheet}>
          <AppText accessibilityRole="header" style={styles.sheetTitle}>Appearance</AppText>
          <AppText style={styles.rowSubtitle}>Change how PulseCity looks.</AppText>
          {([{ value: 'city' as const, label: 'City World' }, { value: 'winter' as const, label: 'Winter Wonderland' }]).map(({ value, label }) => <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: theme === value }} onPress={() => { void updateState({ theme: value }); setAppearanceVisible(false); }} style={styles.themeRow}><AppText style={styles.rowTitle}>{label}</AppText><AppText style={styles.selectedText}>{theme === value ? 'Selected' : ''}</AppText></Pressable>)}
          <Pressable accessibilityRole="button" onPress={() => setAppearanceVisible(false)} style={styles.doneButton}><AppText style={styles.doneText}>Done</AppText></Pressable>
        </View>
      </View>
    </Modal>
  </View>;
}

function Metric({ value, label }: { value: number; label: string }) {
  return <View style={styles.metric}>
    <AppText style={styles.metricValue}>{value}</AppText>
    <AppText style={styles.metricLabel}>{label}</AppText>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: designTokens.color.surfaceSubtle },
  content: { paddingTop: 46, paddingBottom: 120, gap: 0 },
  title: { width: '100%', color: designTokens.color.ink, fontSize: 28, lineHeight: 34, fontWeight: '700', marginBottom: 18 },
  hero: { width: '100%', minHeight: 184, borderRadius: 22, overflow: 'hidden', position: 'relative', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 18, gap: 8 },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(18,10,39,0.42)' },
  heroTitle: { color: designTokens.color.white, fontSize: 23, lineHeight: 29, fontWeight: '700' },
  heroCopy: { color: '#E5DFF4', fontSize: 14, lineHeight: 20 },
  heroActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  signInButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderRadius: 22, backgroundColor: designTokens.color.mintGlow },
  signInText: { color: designTokens.color.ink, fontSize: 14, fontWeight: '700' },
  createButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)' },
  createText: { color: designTokens.color.white, fontSize: 14, fontWeight: '700' },
  metrics: { width: '100%', flexDirection: 'row', gap: 8, marginTop: 12 },
  metric: { flex: 1, minHeight: 95, justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 12, borderRadius: 16, backgroundColor: designTokens.color.surface, borderWidth: 1, borderColor: designTokens.color.border, gap: 6 },
  metricValue: { color: designTokens.color.ink, fontSize: 28, lineHeight: 32, fontWeight: '700' },
  metricLabel: { color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 18 },
  sectionLabel: { width: '100%', color: designTokens.color.textMuted, fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 1.2, marginTop: 24, marginBottom: 8 },
  stuffCard: { width: '100%', overflow: 'hidden', borderRadius: 18, backgroundColor: designTokens.color.surface, borderWidth: 1, borderColor: designTokens.color.border },
  stuffRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  settingRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: designTokens.color.border },
  rowIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: designTokens.color.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 3 },
  rowTitle: { color: designTokens.color.ink, fontSize: 16, lineHeight: 20, fontWeight: '700' },
  rowSubtitle: { color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 18 },
  badge: { position: 'absolute', bottom: 8, right: 16, backgroundColor: designTokens.color.demoBackground, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 },
  badgeText: { color: designTokens.color.demoText, fontSize: 11, fontWeight: '800' },
  message: { width: '100%', color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 12 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(7,16,26,0.38)' },
  sheet: { padding: 22, paddingBottom: 28, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: designTokens.color.surfaceSubtle },
  sheetTitle: { color: designTokens.color.ink, fontSize: 22, lineHeight: 28, fontWeight: '700', marginBottom: 6 },
  themeRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: designTokens.color.border, marginTop: 8 },
  selectedText: { color: designTokens.color.teal, fontSize: 13, fontWeight: '700' },
  doneButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 16, backgroundColor: designTokens.color.surface, marginTop: 10 },
  doneText: { color: designTokens.color.ink, fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
});
