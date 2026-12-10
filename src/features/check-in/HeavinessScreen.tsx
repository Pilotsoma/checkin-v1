import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { FadeInRise } from '@/components/FadeInRise';
import { HeartMark } from '@/components/HeartMark';
import { Screen } from '@/components/Screen';
import { StepSlider } from '@/components/StepSlider';
import { Text } from '@/components/Text';
import { copy } from '@/lib/copy';
import { useStyles, useTheme, type Theme } from '@/theme';
import { useCheckIn } from './CheckInContext';
import { StepProgress } from './StepProgress';

const levelLabel = (n: number) => copy.checkIn.heaviness[String(n) as keyof typeof copy.checkIn.heaviness];

export function HeavinessScreen() {
  const t = useTheme();
  const s = useStyles(styles);
  const { heaviness, setHeaviness } = useCheckIn();
  const reduced = useReducedMotion();

  // The heart fills from the bottom as it gets heavier: 1 → a sliver, 5 → nearly full.
  const level = useSharedValue(0.12 + ((heaviness - 1) / 4) * 0.8);
  useEffect(() => {
    const target = 0.12 + ((heaviness - 1) / 4) * 0.8;
    level.value = reduced
      ? withTiming(target, { duration: t.motion.duration.enter })
      : withSpring(target, t.motion.spring);
  }, [heaviness, level, reduced, t]);

  return (
    <Screen
      back
      headerCenter={<StepProgress step={2} />}
      footer={<Button label={copy.common.next} block onPress={() => router.push('/check-in/mode')} />}
    >
      <View style={s.stack}>
        <View style={s.intro}>
          <FadeInRise index={0}>
            <Text variant="title" accessibilityRole="header">
              {copy.checkIn.heavinessTitle}
            </Text>
          </FadeInRise>
          <FadeInRise index={1}>
            <Text color="textSoft">{copy.checkIn.heavinessHint}</Text>
          </FadeInRise>
        </View>

        <FadeInRise index={2} style={s.visual}>
          <HeartMark size={176} level={level} strokeWidth={5} />
          <Text variant="heading" style={s.level} accessibilityLiveRegion="polite">
            {levelLabel(heaviness)}
          </Text>
        </FadeInRise>

        <FadeInRise index={3}>
          <StepSlider
            value={heaviness}
            onChange={setHeaviness}
            accessibilityLabel={copy.checkIn.heavinessA11y}
            valueText={levelLabel(heaviness)}
          />
        </FadeInRise>
      </View>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.xl },
    intro: { gap: t.spacing.xs },
    visual: { alignItems: 'flex-start', gap: t.spacing.xs, marginLeft: -t.spacing.lg },
    level: { marginLeft: t.spacing.lg },
  });
