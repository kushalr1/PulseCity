import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/app-screen';
import { AppText } from '@/components/ui/app-text';
import { Eyebrow } from '@/components/ui/eyebrow';
import { colors } from '@/constants/theme';
import { designTokens } from '@/shared/design-system/tokens';
import { useAppBootstrap } from '@/providers/app-bootstrap-provider';

export default function DemoSignInScreen() {
  const { state, updateState } = useAppBootstrap();
  const [message, setMessage] = useState<string>();
  const continueAsDemo = async () => {
    const saved = await updateState({ demoSignedIn: true });
    if (!saved) {
      setMessage('Demo mode is active for this session, but could not be saved on this device. You can keep browsing as a guest.');
      return;
    }
    router.replace('/(tabs)/profile');
  };
  return <AppScreen>
    <Eyebrow>DEMO SIGN-IN</Eyebrow>
    <AppText accessibilityRole="header" style={styles.title}>Make it yours.</AppText>
    <AppText style={styles.body}>Continue as a demo user to try profile features such as writing reviews. Browsing, saving places, and events do not require sign-in.</AppText>
    <View style={styles.notice}><AppText style={styles.noticeTitle}>Nothing is sent</AppText><AppText style={styles.body}>This demo has no credential fields, account service, or backend. It stores only a demo-session flag on this device.</AppText></View>
    {message ? <AppText accessibilityRole="alert" style={styles.message}>{message}</AppText> : null}
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !state }} disabled={!state} onPress={() => void continueAsDemo()} style={styles.button}><AppText style={styles.buttonText}>Continue as demo user</AppText></Pressable>
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}><AppText style={styles.backText}>Back to Profile</AppText></Pressable>
  </AppScreen>;
}
const styles = StyleSheet.create({ title: { width: '100%', color: colors.text, fontSize: 34, lineHeight: 42, fontWeight: '700', marginTop: 12 }, body: { width: '100%', color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 10 }, notice: { width: '100%', marginTop: 24, padding: 18, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 6 }, noticeTitle: { color: colors.text, fontSize: 17, fontWeight: '700' }, button: { width: '100%', minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 24, borderRadius: 16, backgroundColor: designTokens.color.teal }, buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' }, back: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 }, backText: { color: designTokens.color.teal, fontSize: 15, fontWeight: '700' }, message: { width: '100%', color: colors.amber, marginTop: 12, fontSize: 13 } });
