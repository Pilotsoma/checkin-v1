import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { copy } from '@/lib/copy';
import { useStyles, useTheme, type Theme } from '@/theme';

const MAX_WORDS = 140;

/** Stable pseudo-random numbers per word, so every word drifts its own way. */
function jitter(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x); // 0..1
}

/**
 * The signature moment: the words loosen, drift up, and dissolve into the
 * blue like breath on glass. With Reduce Motion: a plain, slow fade.
 */
export function LetItGo({ text, onDone }: { text: string; onDone: () => void }) {
  const t = useTheme();
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const words = useMemo(() => text.split(/\s+/).filter(Boolean).slice(0, MAX_WORDS), [text]);

  // the room slowly fills with sky, then a breath of fog passes over it
  const sky = useSharedValue(0);
  const fog = useSharedValue(0);
  const total = reduced ? 1400 : 2600 + Math.min(words.length, MAX_WORDS) * 8;

  useEffect(() => {
    sky.value = withTiming(1, { duration: total, easing: Easing.inOut(Easing.quad) });
    if (!reduced) {
      fog.value = withDelay(
        500,
        withSequence(
          withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        ),
      );
    }
    const done = setTimeout(onDone, total + 200);
    return () => clearTimeout(done);
  }, [sky, fog, total, reduced, onDone]);

  // over the dark theme a lighter wash keeps it calm instead of murky
  const skyMax = t.scheme === 'dark' ? 0.3 : 0.55;
  const skyStyle = useAnimatedStyle(() => ({ opacity: sky.value * skyMax }));
  const fogStyle = useAnimatedStyle(() => ({ opacity: fog.value * 0.5 }));

  return (
    <View style={s.root} accessible accessibilityLabel={copy.vent.letItGoA11y}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.colors.accent }, skyStyle]} />
      <View style={s.words} pointerEvents="none">
        {words.map((w, i) => (
          <Word key={i} word={w} index={i} count={words.length} reduced={reduced} />
        ))}
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, s.fog, fogStyle]} pointerEvents="none" />
    </View>
  );
}

function Word({ word, index, count, reduced }: { word: string; index: number; count: number; reduced: boolean }) {
  const s = useStyles(styles);
  const loosen = useSharedValue(0);
  const drift = useSharedValue(0);

  const dx = (jitter(index, 1) - 0.5) * 8; // loosen sideways
  const rot = (jitter(index, 2) - 0.5) * 8; // degrees
  const rise = 70 + jitter(index, 3) * 140; // how far it floats up
  const sway = (jitter(index, 4) - 0.5) * 40;
  // words near the end of the text go first, like the last thing you said leaving first
  const order = count > 1 ? 1 - index / (count - 1) : 0;
  const delay = 750 + order * Math.min(count * 8, 900) + jitter(index, 5) * 400;

  useEffect(() => {
    if (reduced) {
      drift.value = withDelay(200, withTiming(1, { duration: 1000 }));
      return;
    }
    // a beat of stillness, then the words loosen
    loosen.value = withDelay(250, withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }));
    drift.value = withDelay(delay, withTiming(1, { duration: 1600, easing: Easing.in(Easing.quad) }));
  }, [loosen, drift, delay, reduced]);

  const style = useAnimatedStyle(() => {
    if (reduced) return { opacity: 1 - drift.value };
    return {
      opacity: 1 - drift.value,
      transform: [
        { translateX: loosen.value * dx + drift.value * sway },
        { translateY: -drift.value * rise },
        { rotate: `${loosen.value * rot}deg` },
        { scale: 1 + drift.value * 0.15 },
      ],
    };
  });

  return <Animated.Text style={[s.word, style]}>{word} </Animated.Text>;
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', overflow: 'hidden' },
    words: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: t.spacing.screen,
      maxWidth: t.maxContentWidth + t.spacing.screen * 2,
      alignSelf: 'center',
      width: '100%',
    },
    word: { ...t.text.writing, color: t.colors.text },
    fog: { backgroundColor: t.palette.cloud },
  });
