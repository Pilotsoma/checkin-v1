import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { FadeInRise } from '@/components/FadeInRise';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useCheckIn } from '@/features/check-in/CheckInContext';
import { exercises } from '@/lib/content';
import { copy } from '@/lib/copy';
import { matchExercises } from '@/lib/match';
import { useStyles, type Theme } from '@/theme';
import { ExerciseCard } from './ExerciseCard';

export function TherapyScreen() {
  const s = useStyles(styles);
  const { situations, heaviness } = useCheckIn();
  const list = useMemo(() => matchExercises(exercises, { situations, heaviness }), [situations, heaviness]);

  return (
    <Screen back>
      <View style={s.stack}>
        <View style={s.intro}>
          <FadeInRise index={0}>
            <Text variant="title" accessibilityRole="header">
              {copy.therapy.title}
            </Text>
          </FadeInRise>
          <FadeInRise index={1}>
            <Text color="textSoft">{copy.therapy.subtitle}</Text>
          </FadeInRise>
        </View>
        <View style={s.list}>
          {list.map((e, i) => (
            <FadeInRise key={e.id} index={i + 2}>
              <ExerciseCard exercise={e} />
            </FadeInRise>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.xl },
    intro: { gap: t.spacing.xs },
    list: { gap: t.spacing.md },
  });
