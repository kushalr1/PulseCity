import { useLocalSearchParams } from 'expo-router';
import NotificationsScreen from '@/features/events/presentation/notifications-screen';

export default function NotificationsRoute() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  return <NotificationsScreen initialTab={tab === 'for-you' ? 'for-you' : 'updates'} />;
}
