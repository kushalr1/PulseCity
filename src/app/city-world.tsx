import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import CityWorldScreen from '@/features/city-world/presentation/city-world-screen';
import { statusBarStyleForFocusedRoute } from '@/shared/design-system/status-bar';

export default function CityWorldRoute() {
  const isFocused = useIsFocused();
  const statusBarStyle = statusBarStyleForFocusedRoute('artwork', isFocused);
  const { launch } = useLocalSearchParams<{ launch?: string }>();
  return <>
    {statusBarStyle ? <StatusBar style={statusBarStyle} /> : null}
    <CityWorldScreen launchSurprise={launch === 'surprise'} />
  </>;
}
