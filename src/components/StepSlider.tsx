import { useEffect, useState } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent, type GestureResponderEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';

type Props = {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  accessibilityLabel: string;
  /** spoken value, e.g. "Heavy" */
  valueText: string;
};

const THUMB = 32;

/** A calm stepped slider (1–5). Drag, tap a spot, or use screen-reader swipe up/down. */
export function StepSlider({ value, onChange, min = 1, max = 5, accessibilityLabel, valueText }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const steps = max - min;
  const pos = useSharedValue((value - min) / steps);

  useEffect(() => {
    const target = (value - min) / steps;
    pos.value = reduced ? withTiming(target, { duration: t.motion.duration.tap }) : withSpring(target, t.motion.spring);
  }, [value, min, steps, pos, reduced, t]);

  const usable = Math.max(width - THUMB, 1);
  const set = (v: number) => {
    const next = Math.min(max, Math.max(min, v));
    if (next !== value) {
      haptics.tap();
      onChange(next);
    }
  };
  const fromTouch = (e: GestureResponderEvent) => {
    const x = e.nativeEvent.locationX - THUMB / 2;
    set(min + Math.round((x / usable) * steps));
  };

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: pos.value * usable }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: THUMB / 2 + pos.value * usable }));

  const onAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === 'increment') set(value + 1);
    if (e.nativeEvent.actionName === 'decrement') set(value - 1);
  };

  return (
    <View
      style={s.track}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={fromTouch}
      onResponderMove={fromTouch}
      accessible
      focusable
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value, text: valueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAction}
      // web: arrow keys
      {...({
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') (e.preventDefault(), set(value + 1));
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') (e.preventDefault(), set(value - 1));
        },
      } as object)}
    >
      <View style={s.rail} pointerEvents="none">
        <Animated.View style={[s.fill, fillStyle]} />
      </View>
      <View style={[s.stops, { paddingHorizontal: THUMB / 2 - 3 }]} pointerEvents="none">
        {Array.from({ length: steps + 1 }, (_, i) => (
          <View key={i} style={[s.stop, i + min <= value && s.stopOn]} />
        ))}
      </View>
      <Animated.View style={[s.thumb, thumbStyle]} pointerEvents="none" />
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    track: { height: t.hitTarget + t.spacing.md, justifyContent: 'center' },
    rail: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: t.spacing.xs - 2,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.line,
      overflow: 'hidden',
    },
    fill: { height: '100%', backgroundColor: t.colors.accent, borderRadius: t.radii.pill },
    stops: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
    stop: { width: 6, height: 6, borderRadius: 3, backgroundColor: t.colors.textSoft, opacity: 0.4 },
    stopOn: { backgroundColor: t.colors.onAccent, opacity: 0.5 },
    thumb: {
      position: 'absolute',
      left: 0,
      width: THUMB,
      height: THUMB,
      borderRadius: THUMB / 2,
      backgroundColor: t.colors.surface,
      borderWidth: 2,
      borderColor: t.colors.lineStrong,
      ...t.shadow.raised,
    },
  });
