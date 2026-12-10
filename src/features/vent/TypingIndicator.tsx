import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { copy } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';

/** Three soft dots in a reply bubble. With Reduce Motion they hold still. */
export function TypingIndicator() {
  const s = useStyles(styles);
  return (
    <View style={s.bubble} accessible accessibilityLabel={copy.vent.typingA11y} accessibilityLiveRegion="polite">
      {[0, 1, 2].map((i) => (
        <Dot key={i} index={i} />
      ))}
    </View>
  );
}

function Dot({ index }: { index: number }) {
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const p = useSharedValue(0.35);
  useEffect(() => {
    if (reduced) return;
    p.value = withDelay(
      index * 160,
      withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0.35, { duration: 420 })), -1),
    );
  }, [p, index, reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: reduced ? [] : [{ translateY: (1 - p.value) * 2 }],
  }));
  return <Animated.View style={[s.dot, style]} />;
}

const styles = (t: Theme) =>
  StyleSheet.create({
    bubble: {
      flexDirection: 'row',
      gap: t.spacing.xxs + 2,
      alignSelf: 'flex-start',
      paddingHorizontal: t.spacing.md + 2,
      paddingVertical: t.spacing.md,
      borderRadius: t.radii.card,
      borderBottomLeftRadius: t.spacing.xs - 2,
      backgroundColor: t.colors.surfaceTint,
    },
    dot: { width: t.spacing.xs, height: t.spacing.xs, borderRadius: t.radii.pill, backgroundColor: t.colors.text },
  });
