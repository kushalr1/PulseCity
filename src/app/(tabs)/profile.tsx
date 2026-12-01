import { router } from 'expo-router';
import ProfileScreen from '@/features/profile/presentation/profile-screen';

export default function ProfileRoute() {
  return <ProfileScreen onSignIn={() => router.push('/sign-in')} onSavedPress={() => router.push('/saved')} onNotificationsPress={() => router.push({ pathname: '/notifications', params: { tab: 'for-you' } })} />;
}
