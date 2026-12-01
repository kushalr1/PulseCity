import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, contentMaxWidth, spacing } from '@/constants/theme';

type Props = PropsWithChildren<{ scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; backgroundColor?: string }>;

export function AppScreen({ children, scroll = true, contentStyle, backgroundColor }: Props) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, backgroundColor ? { backgroundColor } : null]}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, backgroundColor ? { backgroundColor } : null, contentStyle]} showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      ) : <View style={[styles.content, styles.inner, backgroundColor ? { backgroundColor } : null, contentStyle]}>{children}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 120, alignItems: 'center' },
  inner: { width: '100%', maxWidth: contentMaxWidth },
});
