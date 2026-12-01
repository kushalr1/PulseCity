import { router, useIsFocused } from 'expo-router';
import { useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { statusBarStyleForFocusedRoute } from '@/shared/design-system/status-bar';

import HomeScreen from '@/features/home/presentation/home-screen';

export default function HomeRoute() {
  const statusBarStyle = statusBarStyleForFocusedRoute('artwork', useIsFocused());
  const onSavedPress = useCallback(() => router.push('/saved'), []);
  const onExplorePress = useCallback((category?: string) => router.push({ pathname: '/explore', params: category !== undefined ? { category, entry: Date.now().toString() } : { focus: '1', entry: Date.now().toString() } }), []);
  const onPlacePress = useCallback((id: string) => router.push({ pathname: '/place/[id]', params: { id } }), []);
  const onCityWorldPress = useCallback(() => router.push('/city-world'), []);
  const onSurprisePress = useCallback(() => router.push({ pathname: '/city-world', params: { launch: 'surprise' } }), []);
  const onEventsPress = useCallback(() => router.push('/(tabs)/events'), []);
  const onNotificationsPress = useCallback(() => router.push('/notifications'), []);
  const onAllCategoriesPress = useCallback(() => router.push('/all-categories'), []);
  return (
    <>
      {statusBarStyle ? <StatusBar style={statusBarStyle} /> : null}
      <HomeScreen
      onSavedPress={onSavedPress}
      onExplorePress={onExplorePress}
      onPlacePress={onPlacePress}
      onCityWorldPress={onCityWorldPress}
      onSurprisePress={onSurprisePress}
      onEventsPress={onEventsPress}
      onNotificationsPress={onNotificationsPress}
      onAllCategoriesPress={onAllCategoriesPress}
      />
    </>
  );
}
