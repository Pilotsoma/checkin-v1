import { router } from 'expo-router';
import { PenLine, Wind, type LucideProps } from 'lucide-react-native';
import { useEffect, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { FadeInRise } from '@/components/FadeInRise';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { copy } from '@/lib/copy';
import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import { useCheckIn, type Mode } from './CheckInContext';
import { StepProgress } from './StepProgress';

const modes: { id: Mode; title: string; body: string; icon: ComponentType<LucideProps> }[] = [
  { id: 'vent', title: copy.checkIn.ventTitle, body: copy.checkIn.ventBody, icon: PenLine },
  { id: 'therapy', title: copy.checkIn.therapyTitle, body: copy.checkIn.therapyBody, icon: Wind },
];

export function ModeScreen() {
  const s = useStyles(styles);
  const { mode, setMode } = useCheckIn();

  return (
    <Screen
      back
      headerCenter={<StepProgress step={3} />}
      footer={
        <Button
          label={copy.checkIn.start}
          block
          disabled={!mode}
          onPress={() => router.push(mode === 'vent' ? '/vent' : '/therapy')}
        />
      }
    >
      <View style={s.stack}>
        <FadeInRise index={0}>
          <Text variant="title" accessibilityRole="header">
            {copy.checkIn.modeTitle}
          </Text>
        </FadeInRise>
        <View style={s.cards} accessibilityRole="radiogroup">
          {modes.map((m, i) => (
            <FadeInRise key={m.id} index={i + 1}>
              <ModeCard {...m} selected={mode === m.id} onSelect={() => setMode(m.id)} />
            </FadeInRise>
          ))}
        </View>
      </View>
    </Screen>
  );
}

function ModeCard({
  title,
  body,
  icon: Icon,
  selected,
  onSelect,
}: {
  title: string;
  body: string;
  icon: ComponentType<LucideProps>;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const reduced = useReducedMotion();
  const pop = useSharedValue(1);

  useEffect(() => {
    if (selected && !reduced) {
      pop.value = withSequence(withTiming(1.02, { duration: t.motion.duration.tap }), withSpring(1, t.motion.spring));
    }
  }, [selected, reduced, pop, t]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <Animated.View style={popStyle}>
      <PressableScale
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${title}. ${body}`}
        onPress={() => {
          haptics.tap();
          onSelect();
        }}
        style={[s.card, selected && s.cardSelected]}
      >
        <View style={[s.icon, selected && s.iconSelected]}>
          <Icon size={t.icon.size.lg} color={t.colors.text} strokeWidth={t.icon.strokeWidth} />
        </View>
        <View style={s.cardText}>
          <Text variant="heading">{title}</Text>
          <Text color="textSoft">{body}</Text>
        </View>
        <View style={[s.radio, selected && s.radioOn]}>{selected ? <View style={s.radioDot} /> : null}</View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.xl },
    cards: { gap: t.spacing.md },
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: t.spacing.md,
      padding: t.spacing.lg,
      minHeight: 132,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    cardSelected: { borderColor: t.colors.lineStrong, backgroundColor: t.colors.surfaceTint },
    icon: {
      width: t.hitTarget + t.spacing.xs,
      height: t.hitTarget + t.spacing.xs,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.surfaceTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconSelected: { backgroundColor: t.colors.surface },
    cardText: { flex: 1, gap: t.spacing.xxs },
    radio: {
      width: t.spacing.lg,
      height: t.spacing.lg,
      borderRadius: t.radii.pill,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.line,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: t.spacing.xxs,
    },
    radioOn: { borderColor: t.colors.lineStrong },
    radioDot: { width: t.spacing.sm, height: t.spacing.sm, borderRadius: t.radii.pill, backgroundColor: t.colors.text },
  });
