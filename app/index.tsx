import { Redirect } from 'expo-router';

import { HomeScreen } from '@/features/home/HomeScreen';
import { useStore } from '@/lib/store';

export default function Index() {
  const { settings } = useStore();
  if (!settings.onboarded) return <Redirect href="/onboarding" />;
  return <HomeScreen />;
}
