import { useLocalSearchParams } from 'expo-router';

import { ExercisePlayer } from '@/features/exercise-player/ExercisePlayer';

export default function ExerciseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExercisePlayer id={id ?? ''} />;
}
