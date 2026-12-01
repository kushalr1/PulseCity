import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/app-text';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { designTokens } from '@/shared/design-system/tokens';

export function CategoryChip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: SymbolViewProps['name'] }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      {icon ? <SymbolView name={icon} tintColor={selected ? designTokens.color.white : designTokens.color.textSecondary} size={16} /> : null}
      <AppText style={[styles.label, selected && styles.selectedLabel]}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 24, paddingVertical: 7, paddingHorizontal: 14, borderWidth: 1, borderColor: designTokens.color.borderStrong, backgroundColor: designTokens.color.white },
  selected: { backgroundColor: designTokens.color.ink, borderColor: designTokens.color.ink },
  label: { color: designTokens.color.textSecondary, fontSize: 14, fontWeight: '600' },
  selectedLabel: { color: designTokens.color.white },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
});
