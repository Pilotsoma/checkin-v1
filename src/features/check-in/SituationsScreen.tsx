import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { FadeInRise } from '@/components/FadeInRise';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { situations } from '@/lib/content';
import { copy } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';
import { useCheckIn } from './CheckInContext';
import { StepProgress } from './StepProgress';

export function SituationsScreen() {
  const s = useStyles(styles);
  const checkIn = useCheckIn();

  return (
    <Screen
      back
      headerCenter={<StepProgress step={1} />}
      footer={
        <Button
          label={copy.common.next}
          block
          disabled={checkIn.situations.length === 0}
          onPress={() => router.push('/check-in/heaviness')}
        />
      }
    >
      <View style={s.stack}>
        <View style={s.intro}>
          <FadeInRise index={0}>
            <Text variant="title" accessibilityRole="header">
              {copy.checkIn.situationsTitle}
            </Text>
          </FadeInRise>
          <FadeInRise index={1}>
            <Text color="textSoft">{copy.checkIn.situationsHint}</Text>
          </FadeInRise>
        </View>
        <View style={s.chips}>
          {situations.map((sit, i) => (
            <FadeInRise key={sit.id} index={i + 2}>
              <Chip
                label={sit.label}
                hint={sit.description}
                selected={checkIn.situations.includes(sit.id)}
                onToggle={() => checkIn.toggleSituation(sit.id)}
              />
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
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs },
  });
