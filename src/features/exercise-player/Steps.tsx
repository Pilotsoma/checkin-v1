import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { FadeInRise } from '@/components/FadeInRise';
import { PressableScale } from '@/components/PressableScale';
import { Text } from '@/components/Text';
import type { Step } from '@/lib/content-schema';
import { copy, fill } from '@/lib/copy';
import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import type { useVoice } from './useVoice';

type Voice = ReturnType<typeof useVoice>;

/** Plays a step's recording once when it appears (if there is one and voice is on). */
function useStepAudio(voice: Voice, file?: string) {
  useEffect(() => {
    voice.play(file);
    return () => voice.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);
}

export function TextStepView({ step, voice }: { step: Extract<Step, { type: 'text' }>; voice: Voice }) {
  const s = useStyles(styles);
  useStepAudio(voice, step.audio);
  return (
    <View style={s.copy}>
      {step.title ? (
        <FadeInRise index={0}>
          <Text variant="title" accessibilityRole="header">
            {step.title}
          </Text>
        </FadeInRise>
      ) : null}
      <FadeInRise index={1}>
        <Text variant="lead">{step.body}</Text>
      </FadeInRise>
    </View>
  );
}

export function AudioStepView({ step, voice }: { step: Extract<Step, { type: 'audio' }>; voice: Voice }) {
  const s = useStyles(styles);
  useStepAudio(voice, step.file);
  return (
    <View style={s.copy}>
      {step.title ? (
        <FadeInRise index={0}>
          <Text variant="title" accessibilityRole="header">
            {step.title}
          </Text>
        </FadeInRise>
      ) : null}
      <FadeInRise index={1}>
        <Text variant="lead">{step.body}</Text>
      </FadeInRise>
      {__DEV__ && !voice.has(step.file) ? (
        <Text variant="caption" color="textSoft">
          {copy.player.voiceMissing}
        </Text>
      ) : null}
    </View>
  );
}

/** One sense per screen, with optional tap-to-count dots (5-4-3-2-1 grounding). */
export function PromptStepView({ step, voice }: { step: Extract<Step, { type: 'prompt' }>; voice: Voice }) {
  const s = useStyles(styles);
  const haptics = useHaptics();
  const [counted, setCounted] = useState(0);
  useStepAudio(voice, step.audio);
  const total = step.count ?? 0;

  return (
    <View style={s.copy}>
      <FadeInRise index={0}>
        <Text variant="title" accessibilityRole="header">
          {step.title}
        </Text>
      </FadeInRise>
      {step.body ? (
        <FadeInRise index={1}>
          <Text variant="lead" color="textSoft">
            {step.body}
          </Text>
        </FadeInRise>
      ) : null}
      {total ? (
        <FadeInRise index={2}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={copy.player.tapToCount}
            accessibilityValue={{ text: fill(copy.player.countA11y, { n: counted, total }) }}
            disabled={counted >= total}
            onPress={() => {
              haptics.tap();
              setCounted((c) => Math.min(total, c + 1));
            }}
            style={s.counter}
          >
            <View style={s.dots}>
              {Array.from({ length: total }, (_, i) => (
                <CountDot key={i} on={i < counted} />
              ))}
            </View>
            <Text variant="small" color="textSoft">
              {counted >= total ? fill(copy.player.countA11y, { n: counted, total }) : copy.player.tapToCount}
            </Text>
          </PressableScale>
        </FadeInRise>
      ) : null}
    </View>
  );
}

function CountDot({ on }: { on: boolean }) {
  const s = useStyles(styles);
  const t = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(on ? 1 : 0);
  const bump = useSharedValue(1);
  useEffect(() => {
    p.value = withTiming(on ? 1 : 0, { duration: t.motion.duration.tap });
    if (on && !reduced) bump.value = withSequence(withTiming(1.25, { duration: 120 }), withSpring(1, t.motion.spring));
  }, [on, p, bump, reduced, t]);
  const fillStyle = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: bump.value }] }));
  return (
    <View style={s.dot}>
      <Animated.View style={[s.dotFill, fillStyle]} />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RING = 168;
const STROKE = 6;
const CIRC = Math.PI * (RING - STROKE);

/** Counts down on its own with a calm ring, then moves on. */
export function TimerStepView({
  step,
  paused,
  onDone,
  voice,
}: {
  step: Extract<Step, { type: 'timer' }>;
  paused: boolean;
  onDone: () => void;
  voice: Voice;
}) {
  const t = useTheme();
  const s = useStyles(styles);
  const duration = step.seconds * 1000;
  const [remaining, setRemaining] = useState(step.seconds);
  const elapsed = useRef(0);
  const progress = useSharedValue(0);
  useStepAudio(voice, step.audio);

  useEffect(() => {
    if (paused) {
      cancelAnimation(progress);
      return;
    }
    const left = Math.max(duration - elapsed.current, 0);
    progress.value = withTiming(1, { duration: left, easing: Easing.linear });
    const startedAt = Date.now() - elapsed.current;
    let finished = false;
    const tick = setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((duration - (Date.now() - startedAt)) / 1000)));
    }, 250);
    const done = setTimeout(() => {
      finished = true;
      onDone();
    }, left);
    return () => {
      clearInterval(tick);
      clearTimeout(done);
      if (!finished) elapsed.current = Date.now() - startedAt;
    };
  }, [paused, duration, onDone, progress]);

  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: CIRC * (1 - progress.value) }));

  return (
    <View style={s.copy}>
      {step.title ? (
        <FadeInRise index={0}>
          <Text variant="title" accessibilityRole="header">
            {step.title}
          </Text>
        </FadeInRise>
      ) : null}
      <FadeInRise index={1}>
        <Text variant="lead">{step.body}</Text>
      </FadeInRise>
      <FadeInRise index={2} style={s.ringWrap}>
        <Svg width={RING} height={RING} style={{ transform: [{ rotate: '-90deg' }] }}>
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={(RING - STROKE) / 2}
            stroke={t.colors.line}
            strokeWidth={STROKE}
            fill="none"
          />
          <AnimatedCircle
            cx={RING / 2}
            cy={RING / 2}
            r={(RING - STROKE) / 2}
            stroke={t.colors.accent}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={[CIRC, CIRC]}
            animatedProps={ringProps}
          />
        </Svg>
        <View style={s.ringLabel}>
          <Text variant="heading" accessibilityLabel={fill(copy.player.secondsA11y, { n: remaining })}>
            {remaining}
          </Text>
        </View>
      </FadeInRise>
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    copy: { gap: t.spacing.lg, paddingTop: t.spacing.lg },
    counter: {
      gap: t.spacing.md,
      padding: t.spacing.lg,
      marginTop: t.spacing.md,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
      minHeight: 120,
      justifyContent: 'center',
    },
    dots: { flexDirection: 'row', gap: t.spacing.sm },
    dot: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.lineStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dotFill: { width: 20, height: 20, borderRadius: 10, backgroundColor: t.colors.accent },
    ringWrap: { alignSelf: 'center', width: RING, height: RING, marginTop: t.spacing.lg },
    ringLabel: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  });
