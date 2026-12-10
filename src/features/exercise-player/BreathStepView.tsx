import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { HeartMark } from '@/components/HeartMark';
import { Text } from '@/components/Text';
import type { BreathStep } from '@/lib/content-schema';
import { copy, fill } from '@/lib/copy';
import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import { buildTimeline } from './breath';
import { CrossfadeText } from './CrossfadeText';
import type { useVoice } from './useVoice';

type Props = {
  step: BreathStep;
  paused: boolean;
  onDone: () => void;
  voice: ReturnType<typeof useVoice>;
};

/**
 * Runs a breathing pattern: a phase engine (JS timers, so pause/resume is exact)
 * drives Reanimated values that the visuals read.
 */
export function BreathStepView({ step, paused, onDone, voice }: Props) {
  const s = useStyles(styles);
  const haptics = useHaptics();
  const timeline = useMemo(() => buildTimeline(step), [step]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(Math.ceil(timeline[0]?.seconds ?? 0));
  const elapsed = useRef(0);

  const progress = useSharedValue(0); // 0 → 1 through the current phase
  const level = useSharedValue(0); // 0 empty lungs → 1 full
  const edge = useSharedValue(0); // which side of the square (box visual)

  const phase = timeline[index];

  // Phase engine
  useEffect(() => {
    if (!phase) {
      onDone();
      return;
    }
    const duration = phase.seconds * 1000;
    if (paused) {
      cancelAnimation(progress);
      cancelAnimation(level);
      return;
    }
    if (elapsed.current === 0) progress.value = 0;
    const left = Math.max(duration - elapsed.current, 0);
    edge.value = phase.slot % 4;
    progress.value = withTiming(1, { duration: left, easing: Easing.linear });
    level.value = withTiming(phase.level, { duration: left, easing: Easing.bezier(0.45, 0, 0.55, 1) });

    const startedAt = Date.now() - elapsed.current;
    let advanced = false;
    const tick = setInterval(() => {
      setRemaining(Math.max(1, Math.ceil((duration - (Date.now() - startedAt)) / 1000)));
    }, 200);
    const next = setTimeout(() => {
      advanced = true;
      elapsed.current = 0;
      setIndex((i) => i + 1);
    }, left);
    return () => {
      clearInterval(tick);
      clearTimeout(next);
      if (!advanced) elapsed.current = Date.now() - startedAt;
    };
  }, [phase, paused, onDone, progress, level, edge]);

  // Cues at the start of each phase: one haptic tick, the voice, and a screen-reader announcement.
  const label = phase ? (phase.label ?? copy.player.phase[phase.kind]) : '';
  useEffect(() => {
    if (!phase) return;
    setRemaining(Math.ceil(phase.seconds));
    haptics.phase();
    voice.play(step.phaseAudio?.[phase.kind]);
    if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!phase) return null;

  return (
    <View style={s.root}>
      <View style={s.visual}>
        {step.visual === 'box' ? (
          <BoxVisual progress={progress} edge={edge} level={level} label={label} remaining={remaining} />
        ) : (
          <HeartVisual level={level} />
        )}
      </View>
      {step.visual === 'heart' ? (
        <View style={s.labelBelow} accessibilityLiveRegion="polite">
          <CrossfadeText text={label} variant="title" />
          <Text variant="caption" color="textSoft" align="center">
            {remaining}
          </Text>
        </View>
      ) : null}
      <Text variant="caption" color="textSoft" align="center">
        {fill(copy.player.cycleOf, { n: phase.cycle + 1, total: step.cycles })}
      </Text>
    </View>
  );
}

// --- Box: a soft rounded square with a glowing dot travelling its edges -------

const SIZE = 248;
const PAD = 20;
const SIDE = SIZE - PAD * 2;
const R = 32;

function pointOn(edge: number, t: number) {
  'worklet';
  const straight = SIDE - 2 * R;
  const arc = (Math.PI * R) / 2;
  const d = t * (straight + arc);
  const starts = [
    [R, 0, 1, 0, SIDE - R, R, -Math.PI / 2],
    [SIDE, R, 0, 1, SIDE - R, SIDE - R, 0],
    [SIDE - R, SIDE, -1, 0, R, SIDE - R, Math.PI / 2],
    [0, SIDE - R, 0, -1, R, R, Math.PI],
  ];
  const [sx, sy, dx, dy, cx, cy, a0] = starts[edge % 4]!;
  if (d <= straight) return { x: PAD + sx! + dx! * d, y: PAD + sy! + dy! * d };
  const a = a0! + ((d - straight) / arc) * (Math.PI / 2);
  return { x: PAD + cx! + R * Math.cos(a), y: PAD + cy! + R * Math.sin(a) };
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function BoxVisual({
  progress,
  edge,
  level,
  label,
  remaining,
}: {
  progress: SharedValue<number>;
  edge: SharedValue<number>;
  level: SharedValue<number>;
  label: string;
  remaining: number;
}) {
  const t = useTheme();
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const glowId = `glow-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const dotProps = useAnimatedProps(() => {
    const p = pointOn(edge.value, progress.value);
    return { cx: p.x, cy: p.y };
  });
  // Reduce Motion: no travelling dot. The square fills with sky as you breathe in,
  // stays full on the hold, and empties as you breathe out. Nothing moves.
  const innerStyle = useAnimatedStyle(() => ({ opacity: 0.06 + level.value * 0.42 }));

  return (
    <View style={{ width: SIZE, height: SIZE }}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={t.colors.accent} stopOpacity={0.55} />
            <Stop offset="1" stopColor={t.colors.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect
          x={PAD}
          y={PAD}
          width={SIDE}
          height={SIDE}
          rx={R}
          fill={t.colors.surface}
          stroke={t.colors.line}
          strokeWidth={3}
        />
        {!reduced ? (
          <>
            <AnimatedCircle animatedProps={dotProps} r={22} fill={`url(#${glowId})`} />
            <AnimatedCircle
              animatedProps={dotProps}
              r={7}
              fill={t.colors.accent}
              stroke={t.colors.surface}
              strokeWidth={2}
            />
          </>
        ) : null}
      </Svg>
      {reduced ? <Animated.View style={[s.inner, innerStyle]} pointerEvents="none" /> : null}
      <View style={s.boxLabel} accessibilityLiveRegion="polite">
        <CrossfadeText text={label} variant="heading" />
        <Text variant="caption" color="textSoft" align="center">
          {remaining}
        </Text>
      </View>
    </View>
  );
}

// --- Heart: the mark gently grows on the in-breath and settles on the out-breath

function HeartVisual({ level }: { level: SharedValue<number> }) {
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  // Reduce Motion: the heart holds still and only the ring behind it brightens and dims.
  const heart = useAnimatedStyle(() => ({ transform: reduced ? [] : [{ scale: 0.8 + level.value * 0.32 }] }));
  // a quiet ring that widens with the breath, so the pace reads even at a glance
  const ring = useAnimatedStyle(() => ({
    opacity: reduced ? 0.15 + level.value * 0.75 : 0.25 + level.value * 0.45,
    transform: reduced ? [] : [{ scale: 0.72 + level.value * 0.36 }],
  }));
  return (
    <View style={s.heartWrap}>
      <Animated.View style={[s.heartRing, ring]} />
      <Animated.View style={heart}>
        <HeartMark size={200} strokeWidth={5} />
      </Animated.View>
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing.lg },
    visual: { alignItems: 'center', justifyContent: 'center', minHeight: SIZE },
    inner: {
      position: 'absolute',
      left: PAD + 6,
      top: PAD + 6,
      width: SIDE - 12,
      height: SIDE - 12,
      borderRadius: R - 6,
      backgroundColor: t.colors.accent,
    },
    boxLabel: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: t.spacing.xxs },
    labelBelow: { gap: t.spacing.xxs, alignItems: 'center', minWidth: 240 },
    heartWrap: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center' },
    heartRing: {
      position: 'absolute',
      width: 248,
      height: 248,
      borderRadius: 124,
      borderWidth: 2,
      borderColor: t.colors.accent,
      backgroundColor: t.colors.surfaceTint,
    },
  });
