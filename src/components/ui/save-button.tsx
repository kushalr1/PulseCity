import { Pressable, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { colors } from '@/constants/theme';

export function SaveButton({ saved, onPress, size = 18, appearance = 'default' }: { saved: boolean; onPress: () => void; size?: number; appearance?: 'default' | 'light' }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove from saved places' : 'Save place'} accessibilityState={{ selected: saved }} onPress={onPress} style={({ pressed }) => [styles.button, appearance === 'light' && styles.lightButton, pressed && styles.pressed]}>
      <SymbolView name={{ ios: saved ? 'bookmark.fill' : 'bookmark', android: saved ? 'bookmark' : 'bookmark_border', web: saved ? 'bookmark' : 'bookmark_border' }} tintColor={appearance === 'light' ? (saved ? '#0B7A69' : '#0E1726') : (saved ? colors.mint : colors.text)} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.94)', borderWidth: 1, borderColor: 'rgba(14,23,38,0.10)' },
  lightButton: { backgroundColor: 'transparent', borderColor: 'transparent' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.94 }] },
});
