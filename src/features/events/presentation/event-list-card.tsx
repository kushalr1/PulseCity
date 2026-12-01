import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { AppText } from '@/components/ui/app-text';
import { colors } from '@/constants/theme';
import { designTokens } from '@/shared/design-system/tokens';
import type { HomeEvent } from '@/features/home/domain/home-events';
import { getEventStartDate, formatEventDateTime } from '@/features/events/application/event-selection';

type Props = {
  event: HomeEvent;
  saved: boolean;
  onPress?: () => void;
  onToggleSave?: () => void;
  footer?: string;
};

export function EventListCard({ event, saved, onPress, onToggleSave, footer }: Props) {
  const eventDate = getEventStartDate(event);
  const month = eventDate?.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() ?? '—';
  const day = eventDate?.getDate().toString() ?? '—';
  const dateTimeLabel = event.displayDateLabel ? `${event.displayDateLabel} · ${event.time}` : formatEventDateTime(event);
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.dateTile}><AppText style={styles.month}>{month}</AppText><AppText style={styles.day}>{day}</AppText></View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open ${event.title} details`} onPress={onPress} style={styles.copy}>
          <AppText style={styles.name} numberOfLines={1}>{event.title}</AppText>
          <AppText style={styles.meta} numberOfLines={1}>{dateTimeLabel}</AppText>
          <AppText style={styles.meta} numberOfLines={1}>{event.venue}</AppText>
          {footer ? <AppText style={styles.footer}>{footer}</AppText> : null}
        </Pressable>
        {onToggleSave ? <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${event.title}`} accessibilityState={{ selected: saved }} hitSlop={6} onPress={onToggleSave} style={styles.bookmark}>
          <SymbolView name={{ ios: saved ? 'bookmark.fill' : 'bookmark', android: saved ? 'bookmark' : 'bookmark_border', web: 'bookmark' }} tintColor={colors.text} size={20} />
        </Pressable> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 82, padding: 12, borderRadius: 20, backgroundColor: designTokens.color.surface, borderWidth: 1, borderColor: designTokens.color.border, ...designTokens.elevation.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateTile: { width: 52, height: 52, borderRadius: 14, backgroundColor: designTokens.color.surfaceMuted, alignItems: 'center', justifyContent: 'center', gap: 1 },
  month: { color: designTokens.color.teal, fontSize: 12, lineHeight: 16, fontWeight: '800' },
  day: { color: designTokens.color.ink, fontSize: 20, lineHeight: 24, fontWeight: '700' },
  copy: { flex: 1, minHeight: 52, justifyContent: 'center', gap: 2 },
  name: { color: designTokens.color.ink, fontSize: 16, lineHeight: 20, fontWeight: '700' },
  meta: { color: designTokens.color.textSecondary, fontSize: 13, lineHeight: 17 },
  footer: { color: designTokens.color.teal, fontSize: 12, fontWeight: '700', marginTop: 2 },
  bookmark: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
