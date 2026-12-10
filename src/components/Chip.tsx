import { Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Props = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  hint?: string;
  /** checkbox for multi-select (default), radio for pick-one */
  role?: 'checkbox' | 'radio';
};

/** Multi-select chip. Selecting gives a small spring and a firmer border. */
export function Chip({ label, selected, onToggle, hint, role = 'checkbox' }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const reduced = useReducedMotion();
  const on = useSharedValue(selected ? 1 : 0);
  const bump = useSharedValue(1);

  useEffect(() => {
    on.value = withTiming(selected ? 1 : 0, { duration: t.motion.duration.tap });
    if (selected && !reduced) {
      bump.value = withSequence(
        withTiming(1.04, { duration: t.motion.duration.tap / 2 }),
        withSpring(1, t.motion.spring),
      );
    }
  }, [selected, reduced, on, bump, t]);

  const checkStyle = useAnimatedStyle(() => ({
    opacity: on.value,
    width: on.value * (t.icon.size.sm + t.spacing.xs - 2),
  }));
  const bumpStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  return (
    <Animated.View style={bumpStyle}>
      <PressableScale
        accessibilityRole={role}
        accessibilityState={{ checked: selected }}
        accessibilityLabel={label}
        accessibilityHint={hint}
        onPress={() => {
          haptics.tap();
          onToggle();
        }}
        style={[s.chip, selected && s.selected]}
      >
        <View style={s.row}>
          <Animated.View style={[s.check, checkStyle]}>
            <Check size={t.icon.size.sm} color={t.colors.text} strokeWidth={t.icon.strokeWidth + 0.5} />
          </Animated.View>
          <Text variant="bodyStrong">{label}</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    chip: {
      minHeight: t.hitTarget,
      paddingHorizontal: t.spacing.md,
      borderRadius: t.radii.chip,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
      justifyContent: 'center',
    },
    selected: { backgroundColor: t.colors.surfaceTint, borderColor: t.colors.lineStrong },
    row: { flexDirection: 'row', alignItems: 'center' },
    check: { overflow: 'hidden' },
  });
