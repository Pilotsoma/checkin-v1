import { Footprints, Lightbulb, Music2, Palette, type LucideProps } from 'lucide-react-native';
import { useEffect, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Rect } from 'react-native-svg';

import { HeartMark } from '@/components/HeartMark';
import type { Exercise } from '@/lib/content-schema';
import { useStyles, useTheme, type Theme } from '@/theme';

type Kind = 'box' | 'heart' | 'count' | 'feet' | 'music' | 'art' | 'thinking';

export function previewKind(e: Exercise): Kind {
  const breath = e.steps.find((s) => s.type === 'breath');
  if (breath && breath.type === 'breath') return breath.visual === 'box' ? 'box' : 'heart';
  if (e.steps.some((s) => s.type === 'prompt' && s.count)) return 'count';
  if (e.type === 'music' || e.type === 'art' || e.type === 'thinking') return e.type;
  return 'feet';
}

const icons: Record<'feet' | 'music' | 'art' | 'thinking', ComponentType<LucideProps>> = {
  feet: Footprints,
  music: Music2,
  art: Palette,
  thinking: Lightbulb,
};

const BOX = 56;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A tiny illustration of the exercise that comes alive while the card is pressed. */
export function ExercisePreview({ exercise, active }: { exercise: Exercise; active: boolean }) {
  const t = useTheme();
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const kind = previewKind(exercise);
  const p = useSharedValue(0);

  useEffect(() => {
    if (active && !reduced) {
      p.value = 0;
      p.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) }), -1, kind !== 'box');
    } else {
      cancelAnimation(p);
      p.value = withTiming(0, { duration: t.motion.duration.enter });
    }
  }, [active, reduced, kind, p, t]);

  const dot = useAnimatedProps(() => {
    // around a 32px square inside the 56px tile
    const d = p.value * 4;
    const edge = Math.floor(d) % 4;
    const f = d - Math.floor(d);
    const pts = [
      [12 + f * 32, 12],
      [44, 12 + f * 32],
      [44 - f * 32, 44],
      [12, 44 - f * 32],
    ][edge]!;
    return { cx: pts[0], cy: pts[1] };
  });
  const breathe = useAnimatedStyle(() => ({ transform: [{ scale: 0.86 + p.value * 0.2 }] }));
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -p.value * 3 }] }));

  return (
    <View style={s.tile} accessible={false} importantForAccessibility="no-hide-descendants">
      {kind === 'box' ? (
        <Svg width={BOX} height={BOX}>
          <Rect x={12} y={12} width={32} height={32} rx={8} fill="none" stroke={t.colors.text} strokeWidth={1.75} />
          <AnimatedCircle
            animatedProps={dot}
            r={4}
            fill={t.colors.accent}
            stroke={t.colors.surface}
            strokeWidth={1.5}
          />
        </Svg>
      ) : kind === 'heart' ? (
        <Animated.View style={breathe}>
          <HeartMark size={40} strokeWidth={7} />
        </Animated.View>
      ) : kind === 'count' ? (
        <View style={s.countDots}>
          {[0, 1, 2, 3, 4].map((i) => (
            <CountDot key={i} i={i} p={p} />
          ))}
        </View>
      ) : (
        <Animated.View style={bob}>
          {(() => {
            const Icon = icons[kind];
            return <Icon size={t.icon.size.md} color={t.colors.text} strokeWidth={t.icon.strokeWidth} />;
          })()}
        </Animated.View>
      )}
    </View>
  );
}

function CountDot({ i, p }: { i: number; p: ReturnType<typeof useSharedValue<number>> }) {
  const s = useStyles(styles);
  const style = useAnimatedStyle(() => ({ opacity: p.value * 5 > i ? 1 : 0.25 }));
  return <Animated.View style={[s.countDot, style]} />;
}

const styles = (t: Theme) =>
  StyleSheet.create({
    tile: {
      width: BOX,
      height: BOX,
      borderRadius: t.radii.chip + 4,
      backgroundColor: t.colors.surfaceTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countDots: { flexDirection: 'row', gap: 3 },
    countDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: t.colors.text },
  });
