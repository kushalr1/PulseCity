import { router } from 'expo-router';
import AllCategoriesScreen from '@/features/places/presentation/all-categories-screen';

export default function AllCategoriesRoute() {
  return <AllCategoriesScreen
    onBack={() => router.back()}
    onCategoryPress={(category) => router.push({ pathname: '/(tabs)/explore', params: { category } })}
  />;
}
