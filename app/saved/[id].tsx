import { useLocalSearchParams } from 'expo-router';

import { SavedVentScreen } from '@/features/saved/SavedVentScreen';

export default function SavedVentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SavedVentScreen id={id ?? ''} />;
}
