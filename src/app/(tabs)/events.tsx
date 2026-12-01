import { router } from 'expo-router';
import EventsScreen from '@/features/events/presentation/events-screen';

export default function EventsRoute() {
  return <EventsScreen onNotificationsPress={() => router.push('/notifications')} />;
}
