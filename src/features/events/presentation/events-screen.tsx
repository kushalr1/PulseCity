import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import { AppText } from '@/components/ui/app-text';
import { AppScreen } from '@/components/layout/app-screen';
import { EmptyState } from '@/components/ui/empty-state';
import type { SymbolViewProps } from 'expo-symbols';
import { designTokens } from '@/shared/design-system/tokens';
import { eventDateLabel, homeEvents, type HomeEvent } from '@/features/home/domain/home-events';
import { cancelEventReminder, enqueueReminderWork, makeReminderRecord, scheduleEventReminder } from '@/features/events/application/event-reminders';
import { getEventCategories, selectEvents, type EventDateFilter, type EventPeriod } from '@/features/events/application/event-selection';
import { EventListCard } from './event-list-card';
import type { SavedEventSnapshot } from '@/features/storage/storage-schema';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';
import { eventIllustrations } from '@/features/home/presentation/home-illustration-assets';

type Props = { onNotificationsPress: () => void };

export default function EventsScreen({ onNotificationsPress }: Props) {
  const { state, updateState, getCurrentState, reminderRecovery } = useAppBootstrap();
  const [period, setPeriod] = useState<EventPeriod>('upcoming');
  const [category, setCategory] = useState('All');
  const [date, setDate] = useState<EventDateFilter | undefined>();
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | undefined>();
  const [detailEvent, setDetailEvent] = useState<HomeEvent | null>(null);
  const [reminderOverrides, setReminderOverrides] = useState<Record<string, { active?: boolean; unresolvedIds?: string[] }>>({});
  const reminderRecoveryReady = Boolean(reminderRecovery?.finished);
  const reminderRecoveryFailed = reminderRecovery?.status === 'failed';
  const savedIds = state?.savedEventIds ?? [];
  const categories = useMemo(() => {
    const available = getEventCategories(homeEvents);
    return [...['Music', 'Food', 'Workshop'], ...available.filter((item) => !['Music', 'Food', 'Workshop'].includes(item))];
  }, []);
  const selected = useMemo(() => selectEvents(homeEvents, { period, category, date }), [category, date, period]);
  const pastSaved = period === 'past' ? selected.filter((event) => savedIds.includes(event.id)) : [];
  const unresolvedByEvent = { ...(reminderRecovery?.unresolvedIds ?? {}) };
  const activeEventIds = new Set(reminderRecovery?.activeEventIds ?? []);
  for (const [eventId, override] of Object.entries(reminderOverrides)) {
    if (override.active === true) activeEventIds.add(eventId);
    if (override.active === false) activeEventIds.delete(eventId);
    if (override.unresolvedIds) unresolvedByEvent[eventId] = override.unresolvedIds;
    else if (Object.hasOwn(override, 'unresolvedIds')) delete unresolvedByEvent[eventId];
  }
  const uncertainReminderIds = unresolvedByEvent;
  const scheduledReminderEventIds = [...activeEventIds];
  const updateReminderOverride = (eventId: string, patch: { active?: boolean; unresolvedIds?: string[] }) => {
    setReminderOverrides((current) => ({ ...current, [eventId]: { ...current[eventId], ...patch } }));
  };

  const toggleSaved = (event: HomeEvent) => enqueueReminderWork(event.id, async () => {
    const currentState = getCurrentState();
    if (!currentState) return;
    const currentSavedIds = currentState.savedEventIds;
    const currentReminders = currentState.eventReminders;
    setMessage(undefined);
    const existingReminder = currentReminders.find((item) => item.eventId === event.id);
    if (currentSavedIds.includes(event.id)) {
      const reminderIds = [...new Set([...(uncertainReminderIds[event.id] ?? []), ...(existingReminder ? [existingReminder.notificationId] : [])])];
      const cancelResults = await Promise.all(reminderIds.map(async (notificationId) => ({ notificationId, cancelled: await cancelEventReminder(notificationId) })));
      const failedIds = cancelResults.filter(({ cancelled }) => !cancelled).map(({ notificationId }) => notificationId);
      if (failedIds.length) {
        updateReminderOverride(event.id, { active: true });
        const remainingRecord = existingReminder && failedIds.includes(existingReminder.notificationId) ? existingReminder : null;
        const latest = getCurrentState();
        const persisted = await updateState({ eventReminders: [...(latest?.eventReminders ?? currentReminders).filter((item) => item.eventId !== event.id), ...(remainingRecord ? [remainingRecord] : [])] });
        updateReminderOverride(event.id, { unresolvedIds: failedIds });
        setMessage(persisted
          ? 'Could not cancel every reminder. Event stays saved. Tap Retry cancel on its reminder action.'
          : 'Could not cancel every reminder or save its status. Event stays saved. Reopen Events to reconcile, then retry cancellation.');
        return;
      }
      updateReminderOverride(event.id, { active: false });
      const latestBeforeUnsave = getCurrentState() ?? currentState;
      const result = await updateState({
        savedEvents: latestBeforeUnsave.savedEvents.filter((item) => item.id !== event.id),
        savedEventIds: latestBeforeUnsave.savedEventIds.filter((id) => id !== event.id),
        eventReminders: latestBeforeUnsave.eventReminders.filter((item) => item.eventId !== event.id),
      });
      if (result) {
        updateReminderOverride(event.id, { unresolvedIds: [] });
      } else {
        // Keep the event saved after a failed unsave. Its reminder was already cancelled,
        // so remove only that reminder metadata when restoring the event snapshot.
        const latestForRollback = getCurrentState() ?? currentState;
        const originalSnapshot = currentState.savedEvents.find((item) => item.id === event.id);
        const restoredSavedEvents = latestForRollback.savedEvents.some((item) => item.id === event.id) || !originalSnapshot
          ? latestForRollback.savedEvents
          : [...latestForRollback.savedEvents, originalSnapshot];
        await updateState({
          savedEvents: restoredSavedEvents,
          savedEventIds: restoredSavedEvents.map(({ id }) => id),
          eventReminders: reminderIds.length ? latestForRollback.eventReminders.filter((item) => item.eventId !== event.id) : latestForRollback.eventReminders,
        });
        updateReminderOverride(event.id, { unresolvedIds: [] });
        setMessage(existingReminder
          ? 'Could not remove this event. It remains saved, but its reminder was cancelled.'
          : 'Could not remove this event. It remains saved; check device storage and try again.');
      }
      return;
    }
    const snapshot: SavedEventSnapshot = {
      id: event.id,
      savedAt: new Date().toISOString(),
      cached: { name: event.title, dateTime: `${event.daysFromNow === 0 ? 'Today' : event.daysFromNow === 1 ? 'Tomorrow' : `In ${event.daysFromNow} days`} · ${event.time}`, venue: event.venue },
    };
    const savedEvents = [...currentState.savedEvents.filter((item) => item.id !== event.id), snapshot];
    const result = await updateState({ savedEvents, savedEventIds: savedEvents.map(({ id }) => id) });
    if (!result) setMessage('Event saved for this session, but could not confirm the save on this device.');
  });

  const toggleReminder = (event: HomeEvent) => enqueueReminderWork(event.id, async () => {
    const currentState = getCurrentState();
    if (!currentState) return;
    setBusyEventId(event.id);
    try { await performReminderToggle(event, currentState); }
    finally { setBusyEventId((current) => current === event.id ? null : current); }
  });

  const performReminderToggle = async (event: HomeEvent, currentState: NonNullable<ReturnType<typeof getCurrentState>>) => {
    const currentSavedIds = currentState.savedEventIds;
    const currentReminders = currentState.eventReminders;
    if (!currentSavedIds.includes(event.id) && !(uncertainReminderIds[event.id]?.length)) return;
    setMessage(undefined);
    const existing = currentReminders.find((item) => item.eventId === event.id);
    const uncertainIds = uncertainReminderIds[event.id] ?? [];
    if (existing || uncertainIds.length > 0) {
      const notificationIds = [...new Set([...uncertainIds, ...(existing ? [existing.notificationId] : [])])];
      const results = await Promise.all(notificationIds.map(async (notificationId) => ({ notificationId, cancelled: await cancelEventReminder(notificationId) })));
      const failedIds = results.filter(({ cancelled }) => !cancelled).map(({ notificationId }) => notificationId);
      if (failedIds.length) {
        updateReminderOverride(event.id, { active: true, unresolvedIds: failedIds });
        setMessage('Could not cancel every reminder. Some may still arrive; tap Retry cancel to try again.');
      } else {
        updateReminderOverride(event.id, { active: false });
        const latest = getCurrentState();
        const saved = await updateState({ eventReminders: (latest?.eventReminders ?? currentReminders).filter((item) => item.eventId !== event.id) });
        if (saved) {
          updateReminderOverride(event.id, { unresolvedIds: [] });
          setMessage('Reminder cancelled. No reminder remains scheduled.');
        } else {
          updateReminderOverride(event.id, { active: false, unresolvedIds: [] });
          setMessage('The reminder was cancelled, but its saved status could not be updated. Reopen Events to reconcile it.');
        }
      }
      return;
    }
    if (!currentSavedIds.includes(event.id)) return;
    const result = await scheduleEventReminder(event, currentSavedIds);
    if (result.status === 'scheduled') {
      updateReminderOverride(event.id, { active: true });
      const record = makeReminderRecord(event, result.notificationId, result.scheduledAt);
      const latest = getCurrentState();
      const saved = await updateState({ eventReminders: [...(latest?.eventReminders ?? currentReminders), record] });
      if (saved) {
        updateReminderOverride(event.id, { unresolvedIds: [] });
        setMessage('Reminder scheduled for the event start.');
      } else {
        const cancelled = await cancelEventReminder(result.notificationId);
        await updateState({ eventReminders: currentReminders });
        if (cancelled) {
          updateReminderOverride(event.id, { active: false });
          setMessage('Reminder could not be saved, so it was cancelled. No reminder remains scheduled.');
        } else {
          updateReminderOverride(event.id, { active: true, unresolvedIds: [result.notificationId] });
          setMessage('Reminder could not be saved or cancelled. It may still arrive; tap Retry cancel to resolve it.');
        }
      }
    } else if (result.status === 'permission-denied') {
      setMessage('Notifications are off. Allow them in Settings to get event reminders.');
    } else if (result.status === 'unavailable') {
      setMessage('Notifications are unavailable on this device. Your event remains saved.');
    } else if (result.status === 'ineligible') {
      setMessage('Save this upcoming event before setting a reminder.');
    } else {
      setMessage('Could not schedule reminder. Your event remains saved. Try again.');
    }
  };

  const emptyTitle = period === 'past' ? 'No past saved events' : date || category !== 'All' ? 'No events match' : 'No upcoming events';
  const emptyMessage = period === 'past' ? 'Saved events will appear here after they happen.' : 'Try another category or date.';
  // Keep the approved Acoustic Evenings hero stable while the date chips reorder/filter the list.
  const featured = period === 'upcoming' ? selected.find((event) => event.id === 'acoustic') ?? selected[0] : undefined;
  const selectedArea = state?.selectedArea ?? { city: 'Gurugram', name: 'Sector 29' };
  const detailHasReminder = detailEvent ? scheduledReminderEventIds.includes(detailEvent.id) : false;
  const detailHasUncertainReminder = detailEvent ? Boolean(uncertainReminderIds[detailEvent.id]?.length) : false;
  const detailReminderLabel = !detailEvent ? 'Remind me' : busyEventId === detailEvent.id ? 'Working…' : !reminderRecoveryReady ? 'Checking reminders…' : reminderRecoveryFailed && !detailHasReminder && !detailHasUncertainReminder ? 'Reminder check unavailable' : detailHasUncertainReminder ? 'Retry cancel' : detailHasReminder ? 'Cancel reminder' : savedIds.includes(detailEvent.id) ? 'Remind me' : 'Save to set reminder';
  const detailReminderDisabled = !detailEvent || busyEventId === detailEvent.id || !reminderRecoveryReady || (reminderRecoveryFailed && !detailHasReminder && !detailHasUncertainReminder) || (!savedIds.includes(detailEvent.id) && !detailHasReminder && !detailHasUncertainReminder);

  return <View style={styles.screen}>
    <AppScreen backgroundColor={designTokens.color.surfaceSubtle} contentStyle={styles.screenContent}>
      <View style={styles.topline}>
        <AppText accessibilityRole="header" style={styles.title}>Events</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Open notifications" onPress={onNotificationsPress} style={styles.inboxButton}>
          <SymbolView name={{ ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }} tintColor={designTokens.color.ink} size={22} />
        </Pressable>
      </View>
      <View style={styles.locationRow}>
        <SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={designTokens.color.textSecondary} size={18} />
        <AppText style={styles.locationText}>{selectedArea.city} · {selectedArea.name}</AppText>
        <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} tintColor={designTokens.color.textSecondary} size={16} />
      </View>
      <AppText style={styles.subtitle}>What’s on around the city · demo listings</AppText>
      {period === 'past' ? <Pressable accessibilityRole="button" accessibilityLabel="Back to upcoming" onPress={() => setPeriod('upcoming')} style={styles.backToUpcoming}><AppText style={styles.backToUpcomingText}>‹ Back to upcoming</AppText></Pressable> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRail}>
        {([
          { label: 'Today', value: 'today' }, { label: 'This weekend', value: 'this-weekend' },
          { label: 'Free', value: 'free' }, { label: 'Under ₹500', value: 'under-500' },
        ] as const).map((item) => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: date === item.value }} onPress={() => setDate(date === item.value ? undefined : item.value)} style={[styles.chip, date === item.value && styles.chipSelected]}>
          <AppText style={[styles.chipText, date === item.value && styles.chipTextSelected]}>{item.label}</AppText>
        </Pressable>)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRail}>
        {[{ label: 'All types', value: 'All' }, ...categories.map((item) => ({ label: item, value: item }))].map((item) => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: category === item.value }} onPress={() => setCategory(item.value)} style={[styles.chip, category === item.value && styles.typeChipSelected]}>
          {item.value !== 'All' ? <SymbolView name={typeIcons[item.value] ?? typeIcons.default} tintColor={category === item.value ? designTokens.color.white : designTokens.color.textSecondary} size={17} /> : null}
          <AppText style={[styles.chipText, category === item.value && styles.chipTextSelected]}>{item.label}</AppText>
        </Pressable>)}
      </ScrollView>
      <AppText style={styles.organiserNote}>Price and who it suits are organiser-listed in this demo.</AppText>
      {reminderRecoveryFailed ? <AppText accessibilityRole="alert" style={styles.message}>Could not check existing local reminders. Reopen Events to retry; new reminders are paused until then.</AppText> : null}
      {message ? <AppText accessibilityRole="alert" style={styles.message}>{message}</AppText> : null}
      {period === 'upcoming' ? <>
        <AppText accessibilityRole="header" style={styles.sectionTitle}>Featured</AppText>
        {featured ? <View style={styles.featuredCard}>
          <Image source={eventIllustrations[featured.id]} contentFit="cover" style={StyleSheet.absoluteFill} />
          <View pointerEvents="none" style={styles.featuredShade} />
          <Pressable accessibilityRole="button" accessibilityLabel={`${savedIds.includes(featured.id) ? 'Remove' : 'Save'} ${featured.title}`} accessibilityState={{ selected: savedIds.includes(featured.id) }} onPress={() => { void toggleSaved(featured); }} style={styles.featuredBookmark}>
            <SymbolView name={{ ios: savedIds.includes(featured.id) ? 'bookmark.fill' : 'bookmark', android: savedIds.includes(featured.id) ? 'bookmark' : 'bookmark_border', web: 'bookmark' }} tintColor={designTokens.color.ink} size={20} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${featured.title} details`} onPress={() => setDetailEvent(featured)} style={styles.featuredCopy}>
            <AppText style={styles.featuredEyebrow}>{featured.category.toUpperCase()} · {featured.priceLabel?.toUpperCase() ?? 'DEMO'}</AppText>
            <AppText style={styles.featuredTitle}>{featured.title}</AppText>
            <View style={styles.featuredMetaRow}>
              <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} tintColor={designTokens.color.white} size={15} />
              <AppText style={styles.featuredMeta}>{featured.displayDateLabel ?? eventDateLabel(featured.daysFromNow)} · {featured.time}</AppText>
              <SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={designTokens.color.white} size={15} />
              <AppText style={styles.featuredMeta} numberOfLines={1}>{featured.venue}</AppText>
            </View>
          </Pressable>
        </View> : <EmptyState title={emptyTitle} message={emptyMessage} />}
      </> : <AppText accessibilityRole="header" style={styles.sectionTitle}>Past saved events</AppText>}
      {period === 'past' ? <View style={styles.list}>{pastSaved.map((event) => <EventListCard key={event.id} event={event} saved={savedIds.includes(event.id)} onPress={() => setDetailEvent(event)} onToggleSave={() => { void toggleSaved(event); }} />)}
        {(state?.savedEvents ?? []).filter((saved) => !homeEvents.some((event) => event.id === saved.id)).map((saved) => <View key={saved.id} style={styles.unavailable}>
          <View style={styles.unavailableCopy}><AppText style={styles.eventTitle}>{saved.cached.name}</AppText><AppText style={styles.eventMeta}>{saved.cached.dateTime} · {saved.cached.venue}</AppText><AppText style={styles.message}>No longer available</AppText></View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove unavailable ${saved.cached.name}`} onPress={() => { if (state) void updateState({ savedEvents: state.savedEvents.filter((item) => item.id !== saved.id), savedEventIds: savedIds.filter((id) => id !== saved.id) }); }} style={styles.remove}><AppText style={styles.removeText}>Remove</AppText></Pressable>
        </View>)}
        {pastSaved.length === 0 && !(state?.savedEvents ?? []).some((saved) => !homeEvents.some((event) => event.id === saved.id)) ? <EmptyState title={emptyTitle} message={emptyMessage} /> : null}
      </View> : <View style={styles.list}>{selected.filter((event) => event.id !== featured?.id).map((event) => <EventListCard key={event.id} event={event} saved={savedIds.includes(event.id)} footer={event.priceLabel} onPress={() => setDetailEvent(event)} onToggleSave={() => { void toggleSaved(event); }} />)}</View>}
      {period === 'upcoming' ? <Pressable accessibilityRole="button" accessibilityLabel="View past saved events" onPress={() => setPeriod('past')} style={styles.pastLink}><AppText style={styles.pastLinkText}>Past saved events</AppText></Pressable> : null}
      <View style={styles.demoBadge}><AppText style={styles.demoBadgeText}>Demo data</AppText></View>
    </AppScreen>
    <Modal visible={detailEvent !== null} transparent animationType="slide" onRequestClose={() => setDetailEvent(null)}>
      {detailEvent ? <View style={styles.modalBackdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close event details" onPress={() => setDetailEvent(null)} style={StyleSheet.absoluteFill} />
        <View style={styles.detailSheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.detailHeading}><View style={styles.detailCopy}><AppText style={styles.detailType}>{detailEvent.category.toUpperCase()} · DEMO</AppText><AppText style={styles.detailTitle}>{detailEvent.title}</AppText></View><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setDetailEvent(null)} style={styles.closeButton}><SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={designTokens.color.ink} size={18} /></Pressable></View>
          <AppText style={styles.detailMeta}>{eventDateLabel(detailEvent.daysFromNow)} · {detailEvent.time}</AppText>
          <AppText style={styles.detailMeta}>{detailEvent.venue}</AppText>
          {detailEvent.description ? <AppText style={styles.detailDescription}>{detailEvent.description}</AppText> : null}
          <Pressable accessibilityRole="button" accessibilityLabel={`${detailReminderLabel} for ${detailEvent.title}`} accessibilityState={{ disabled: detailReminderDisabled }} disabled={detailReminderDisabled} onPress={() => { void toggleReminder(detailEvent); }} style={[styles.reminderButton, detailReminderDisabled && styles.disabled]}>
            <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} tintColor={designTokens.color.white} size={17} />
            <AppText style={styles.reminderButtonText}>{detailReminderLabel}</AppText>
          </Pressable>
        </View>
      </View> : null}
    </Modal>
  </View>;
}

const typeIcons: Record<string, NonNullable<SymbolViewProps['name']>> = {
  Music: { ios: 'music.note' as const, android: 'music_note', web: 'music_note' },
  Food: { ios: 'fork.knife' as const, android: 'restaurant', web: 'restaurant' },
  Workshop: { ios: 'pencil.tip' as const, android: 'edit', web: 'edit' },
  Comedy: { ios: 'theatermasks' as const, android: 'theater_comedy', web: 'theater_comedy' },
  Sports: { ios: 'figure.run' as const, android: 'directions_run', web: 'directions_run' },
  Community: { ios: 'person.2' as const, android: 'groups', web: 'groups' },
  Culture: { ios: 'building.columns' as const, android: 'museum', web: 'museum' },
  default: { ios: 'sparkles' as const, android: 'auto_awesome', web: 'auto_awesome' },
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: designTokens.color.surfaceSubtle },
  screenContent: { paddingTop: 14, paddingBottom: 105 },
  topline: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  inboxButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 16, backgroundColor: designTokens.color.surface, ...designTokens.elevation.card },
  title: { color: designTokens.color.ink, fontSize: 28, lineHeight: 34, fontWeight: '700' },
  locationRow: { width: '100%', minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 0 },
  locationText: { color: designTokens.color.textSecondary, fontSize: 14, lineHeight: 20, fontWeight: '600', flex: 1 },
  subtitle: { width: '100%', color: designTokens.color.textSecondary, fontSize: 15, lineHeight: 21, marginTop: 6, marginBottom: 18 },
  chipRail: { gap: 8, paddingRight: 16, marginBottom: 10 },
  chip: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, borderRadius: 20, backgroundColor: designTokens.color.surface, borderWidth: 1, borderColor: designTokens.color.borderStrong },
  chipSelected: { backgroundColor: designTokens.color.ink, borderColor: designTokens.color.ink },
  typeChipSelected: { backgroundColor: designTokens.color.ink, borderColor: designTokens.color.ink },
  chipText: { color: designTokens.color.textSecondary, fontSize: 14, lineHeight: 18, fontWeight: '600' },
  chipTextSelected: { color: designTokens.color.white },
  organiserNote: { width: '100%', color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 8, marginBottom: 22 },
  sectionTitle: { width: '100%', color: designTokens.color.ink, fontSize: 21, lineHeight: 27, fontWeight: '700', marginBottom: 12 },
  featuredCard: { width: '100%', height: 292, overflow: 'hidden', borderRadius: 22, backgroundColor: designTokens.color.cityWorldNight, position: 'relative', justifyContent: 'flex-end', ...designTokens.elevation.card },
  featuredShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,16,26,0.14)' },
  featuredBookmark: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: designTokens.color.white, ...designTokens.elevation.raised },
  featuredCopy: { paddingHorizontal: 17, paddingTop: 44, paddingBottom: 18, backgroundColor: 'rgba(7,16,26,0.88)', gap: 6 },
  featuredEyebrow: { color: designTokens.color.mintGlow, fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.9 },
  featuredTitle: { color: designTokens.color.white, fontSize: 23, lineHeight: 29, fontWeight: '700' },
  featuredMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  featuredMeta: { color: '#E8EDF5', fontSize: 12, lineHeight: 17, flexShrink: 1 },
  list: { width: '100%', gap: 14, marginTop: 15, paddingBottom: 18 },
  pastLink: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  pastLinkText: { color: designTokens.color.textSecondary, fontSize: 14, fontWeight: '600' },
  unavailable: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, backgroundColor: designTokens.color.surface, borderRadius: 18, borderWidth: 1, borderColor: designTokens.color.border },
  unavailableCopy: { flex: 1, gap: 4 },
  eventTitle: { color: designTokens.color.ink, fontSize: 16, fontWeight: '700' },
  eventMeta: { color: designTokens.color.textSecondary, fontSize: 13 },
  remove: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
  removeText: { color: designTokens.color.ink, fontSize: 13, fontWeight: '700' },
  message: { width: '100%', color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 10 },
  demoBadge: { alignSelf: 'flex-end', backgroundColor: designTokens.color.demoBackground, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7, marginTop: 14 },
  demoBadgeText: { color: designTokens.color.demoText, fontSize: 11, fontWeight: '800' },
  backToUpcoming: { width: '100%', minHeight: 44, justifyContent: 'center', marginBottom: 10 },
  backToUpcomingText: { color: designTokens.color.teal, fontSize: 14, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(7,16,26,0.38)' },
  detailSheet: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, backgroundColor: designTokens.color.surfaceSubtle, borderTopLeftRadius: 24, borderTopRightRadius: 24, gap: 10 },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: designTokens.color.borderStrong, marginBottom: 8 },
  detailHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailCopy: { flex: 1, gap: 4 },
  detailType: { color: designTokens.color.teal, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  detailTitle: { color: designTokens.color.ink, fontSize: 24, lineHeight: 30, fontWeight: '700' },
  closeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: designTokens.color.surface },
  detailMeta: { color: designTokens.color.textSecondary, fontSize: 14, lineHeight: 20 },
  detailDescription: { color: designTokens.color.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 4 },
  reminderButton: { minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, borderRadius: 16, backgroundColor: designTokens.color.teal, marginTop: 12 },
  reminderButtonText: { color: designTokens.color.white, fontSize: 15, fontWeight: '700' },
  disabled: { opacity: 0.55 },
});
