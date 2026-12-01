import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { AppScreen } from '@/components/layout/app-screen';
import { EmptyState } from '@/components/ui/empty-state';
import { AppText } from '@/components/ui/app-text';
import { Eyebrow } from '@/components/ui/eyebrow';
import { colors } from '@/constants/theme';
import { designTokens } from '@/shared/design-system/tokens';
import { homeEvents } from '@/features/home/domain/home-events';
import { selectEvents } from '@/features/events/application/event-selection';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';
import { EventListCard } from './event-list-card';

type Tab = 'updates' | 'for-you';
export default function NotificationsScreen({ initialTab = 'updates' }: { initialTab?: Tab }) {
  const { state, updateState } = useAppBootstrap();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [permission, setPermission] = useState('Checking…');
  const [preferenceSaveError, setPreferenceSaveError] = useState(false);
  const [readSaveError, setReadSaveError] = useState(false);
  const [eventSaveError, setEventSaveError] = useState(false);
  const reminders = useMemo(() => state?.eventReminders ?? [], [state?.eventReminders]);
  const preferences = state?.notificationPreferences ?? { forYouEnabled: false, forYouCategories: [] };
  const categories = [...new Set(homeEvents.map((event) => event.category))].sort();
  const suggestions = useMemo(() => selectEvents(homeEvents).filter((event) => preferences.forYouCategories.includes(event.category)).slice(0, 3), [preferences.forYouCategories]);

  useEffect(() => {
    let active = true;
    void Notifications.getPermissionsAsync().then((result) => {
      if (active) setPermission(result.granted ? 'Allowed' : result.canAskAgain ? 'Not enabled' : 'Off in Settings');
    }).catch(() => { if (active) setPermission('Unavailable on this device'); });
    return () => { active = false; };
  }, []);

  const setPreference = async (patch: Partial<typeof preferences>) => {
    setPreferenceSaveError(false);
    const saved = await updateState({ notificationPreferences: { ...preferences, ...patch } });
    if (!saved) setPreferenceSaveError(true);
  };
  const markReminderRead = async (eventId: string) => {
    const reminder = reminders.find((item) => item.eventId === eventId);
    if (!reminder || reminder.read) return;
    setReadSaveError(false);
    const saved = await updateState({ eventReminders: reminders.map((item) => item.eventId === eventId ? { ...item, read: true } : item) });
    if (!saved) {
      await updateState({ eventReminders: reminders });
      setReadSaveError(true);
    }
  };
  return <AppScreen>
    <Eyebrow>YOUR NOTIFICATIONS</Eyebrow>
    <AppText accessibilityRole="header" style={styles.title}>A little heads-up.</AppText>
    <AppText style={styles.subtitle}>Event reminders stay on this device. Suggestions are optional.</AppText>
    <View accessibilityRole="tablist" style={styles.tabs}>
      {([{ id: 'updates' as const, label: 'Updates' }, { id: 'for-you' as const, label: 'For you' }]).map(({ id, label }) => <Pressable key={id} testID={`notifications-tab-${id}`} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={[styles.tab, tab === id && styles.selectedTab]}><AppText style={[styles.tabText, tab === id && styles.selectedText]}>{label}</AppText></Pressable>)}
    </View>
    {tab === 'updates' ? <>
      <View style={styles.permission}><View style={{ flex: 1 }}><AppText style={styles.rowTitle}>Notification permission</AppText><AppText style={styles.subtle}>{permission}</AppText></View><Pressable accessibilityRole="button" onPress={() => void Linking.openSettings()} style={styles.smallButton}><AppText style={styles.smallButtonText}>Settings</AppText></Pressable></View>
      {reminders.length ? <View style={styles.list}>{reminders.map((item) => <Pressable key={item.eventId} testID={`reminder-${item.eventId}`} accessibilityRole="button" accessibilityLabel={`${item.read ? 'Read' : 'Unread'} reminder for ${item.cached.name}`} accessibilityState={{ selected: item.read }} onPress={() => markReminderRead(item.eventId)} style={styles.updateCard}><View style={[styles.dot, !item.read && styles.unread]} /><View style={{ flex: 1 }}><AppText style={styles.rowTitle}>{item.cached.name}</AppText><AppText style={styles.subtle}>Reminder set · {item.cached.dateTime}</AppText><AppText style={styles.subtle}>{item.cached.venue}</AppText><AppText style={styles.demo}>LOCAL REMINDER</AppText></View></Pressable>)}</View> : <EmptyState title="No event reminders yet" message="Save an upcoming event and choose Remind me. Updates only show reminders you set on this device." />}
      {readSaveError && <AppText accessibilityRole="alert" style={styles.saveError}>Could not save the read status. This reminder remains unread; check device storage and try again.</AppText>}
    </> : <>
      <View style={styles.permission}><View style={{ flex: 1 }}><AppText style={styles.rowTitle}>For you suggestions</AppText><AppText style={styles.subtle}>Optional picks from local demo events. No behavior is tracked.</AppText><AppText style={styles.subtle}>{preferences.forYouCategories.length ? 'You can turn suggestions on or off.' : 'Choose at least one category before turning this on.'}</AppText></View><Pressable accessibilityRole="switch" accessibilityState={{ checked: preferences.forYouEnabled, disabled: !state || (!preferences.forYouEnabled && preferences.forYouCategories.length === 0) }} disabled={!state || (!preferences.forYouEnabled && preferences.forYouCategories.length === 0)} onPress={() => void setPreference({ forYouEnabled: !preferences.forYouEnabled })} style={[styles.switch, preferences.forYouEnabled && styles.switchOn]}><AppText style={styles.switchText}>{preferences.forYouEnabled ? 'On' : 'Off'}</AppText></Pressable></View>
      {preferenceSaveError && <AppText accessibilityRole="alert" style={styles.saveError}>Could not confirm this preference was saved on this device. It remains active for this visit.</AppText>}
      {eventSaveError && <AppText accessibilityRole="alert" style={styles.saveError}>Could not save this event change on this device. The bookmark is restored; check storage and try again.</AppText>}
      <AppText style={styles.filterTitle}>Choose event interests</AppText>
      <View style={styles.chips}>{categories.map((category) => { const selected = preferences.forYouCategories.includes(category); return <Pressable key={category} testID={`for-you-category-${category}`} accessibilityRole="checkbox" accessibilityState={{ checked: selected, disabled: !state }} disabled={!state} onPress={() => {
        const nextCategories = selected ? preferences.forYouCategories.filter((item) => item !== category) : [...preferences.forYouCategories, category];
        void setPreference({ forYouCategories: nextCategories, forYouEnabled: nextCategories.length === 0 ? false : preferences.forYouEnabled });
      }} style={[styles.chip, selected && styles.chipOn]}><AppText style={[styles.chipText, selected && styles.chipTextOn]}>{category}</AppText></Pressable>; })}</View>
      {preferences.forYouEnabled ? (preferences.forYouCategories.length ? <View style={styles.list}>{suggestions.map((event) => <EventListCard key={event.id} event={event} saved={(state?.savedEventIds ?? []).includes(event.id)} onToggleSave={async () => {
          if (!state) return;
          setEventSaveError(false);
          const saved = state.savedEventIds.includes(event.id);
          const events = saved ? state.savedEvents.filter((item) => item.id !== event.id) : [...state.savedEvents, { id: event.id, savedAt: new Date().toISOString(), cached: { name: event.title, dateTime: `${event.daysFromNow === 0 ? 'Today' : event.daysFromNow === 1 ? 'Tomorrow' : `In ${event.daysFromNow} days`} · ${event.time}`, venue: event.venue } }];
          const persisted = await updateState({ savedEvents: events, savedEventIds: events.map((item) => item.id) });
          if (!persisted) {
            await updateState({ savedEvents: state.savedEvents, savedEventIds: state.savedEventIds });
            setEventSaveError(true);
          }
        }} footer="DEMO SUGGESTION" />)}</View> : <EmptyState title="No suggestions for these categories yet" message="Try another event category." />) : <EmptyState title="Suggestions are off" message="Choose one or more event categories. Then turn on For you to see demo suggestions." />}
    </>}
  </AppScreen>;
}

const styles = StyleSheet.create({ title: { width: '100%', color: colors.text, fontSize: 31, lineHeight: 38, fontWeight: '700', marginTop: 10 }, subtitle: { width: '100%', color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 18 }, tabs: { flexDirection: 'row', gap: 8, padding: 4, borderRadius: 16, backgroundColor: colors.surfaceRaised, marginBottom: 16 }, tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 13 }, selectedTab: { backgroundColor: colors.surface }, tabText: { color: colors.textMuted, fontSize: 14, fontWeight: '600' }, selectedText: { color: colors.text }, permission: { width: '100%', minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border }, rowTitle: { color: colors.text, fontSize: 15, fontWeight: '700' }, subtle: { color: colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 3 }, saveError: { width: '100%', color: colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 10 }, smallButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }, smallButtonText: { color: designTokens.color.teal, fontSize: 14, fontWeight: '700' }, list: { width: '100%', gap: 10, marginTop: 14 }, updateCard: { width: '100%', minHeight: 64, flexDirection: 'row', gap: 11, padding: 15, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }, dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border, marginTop: 5 }, unread: { backgroundColor: designTokens.color.teal }, demo: { color: designTokens.color.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginTop: 6 }, switch: { minWidth: 58, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised }, switchOn: { backgroundColor: designTokens.color.teal }, switchText: { color: colors.text, fontSize: 13, fontWeight: '700' }, filterTitle: { width: '100%', color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 18, marginBottom: 8 }, chips: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border }, chipOn: { backgroundColor: designTokens.color.teal, borderColor: designTokens.color.teal }, chipText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' }, chipTextOn: { color: '#fff' }});
