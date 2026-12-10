import { router } from 'expo-router';
import { Bookmark, BookmarkCheck } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { CrisisResources } from '@/components/CrisisResources';
import { FadeInRise } from '@/components/FadeInRise';
import { HeartMark } from '@/components/HeartMark';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import type { Exercise } from '@/lib/content-schema';
import { copy } from '@/lib/copy';
import { useHaptics } from '@/lib/haptics';
import { useStore } from '@/lib/store';
import type { Feeling } from '@/lib/storage';
import { useStyles, useTheme, type Theme } from '@/theme';

const feelings: { id: Feeling; label: string; reply: string }[] = [
  { id: 'better', label: copy.complete.better, reply: copy.complete.betterReply },
  { id: 'same', label: copy.complete.same, reply: copy.complete.sameReply },
  { id: 'worse', label: copy.complete.worse, reply: copy.complete.worseReply },
];

/**
 * The end of an exercise. The heart does one warm pulse: the only place the
 * warm accent appears in the app. Ending early is never framed as failing.
 */
export function Completion({ exercise, endedEarly }: { exercise: Exercise; endedEarly: boolean }) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const reduced = useReducedMotion();
  const { logExercise, updateHistoryItem, favorites, toggleFavorite } = useStore();
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const logged = useRef<string | null>(null);

  const warmth = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!logged.current) logged.current = logExercise({ exerciseId: exercise.id, title: exercise.title });
    haptics.success();
    warmth.value = withDelay(
      300,
      withSequence(
        withTiming(1, { duration: t.motion.duration.calm }),
        withTiming(0, { duration: t.motion.duration.breath }),
      ),
    );
    if (!reduced) {
      scale.value = withDelay(
        300,
        withSequence(
          withTiming(1.1, { duration: t.motion.duration.calm }),
          withTiming(1, { duration: t.motion.duration.breath }),
        ),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const choose = (f: Feeling) => {
    setFeeling(f);
    if (logged.current) updateHistoryItem(logged.current, { feeling: f });
  };

  const isFav = favorites.includes(exercise.id);
  const reply = feelings.find((f) => f.id === feeling)?.reply;

  return (
    <Screen
      footer={
        <View style={s.actions}>
          <Button label={copy.complete.home} block onPress={() => router.dismissTo('/')} />
          <Button
            label={isFav ? copy.therapy.unfavorite : copy.therapy.favorite}
            icon={isFav ? BookmarkCheck : Bookmark}
            variant="quiet"
            block
            onPress={() => toggleFavorite(exercise.id)}
          />
        </View>
      }
    >
      <View style={s.stack}>
        <Animated.View style={[s.heart, pulse]} accessible={false}>
          <HeartMark size={96} warmth={warmth} />
        </Animated.View>
        <FadeInRise index={1}>
          <Text variant="display" accessibilityRole="header">
            {endedEarly ? copy.complete.endedEarlyTitle : copy.complete.title}
          </Text>
        </FadeInRise>
        <FadeInRise index={2} style={s.question}>
          <Text variant="lead">{copy.complete.question}</Text>
          <View style={s.options} accessibilityRole="radiogroup">
            {feelings.map((f) => (
              <Chip key={f.id} role="radio" label={f.label} selected={feeling === f.id} onToggle={() => choose(f.id)} />
            ))}
          </View>
        </FadeInRise>
        {reply ? (
          <FadeInRise key={feeling} style={s.reply}>
            <Text color="textSoft" accessibilityLiveRegion="polite">
              {reply}
            </Text>
            {feeling === 'worse' ? <CrisisResources compact /> : null}
          </FadeInRise>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.lg, paddingTop: t.spacing.xl },
    heart: { alignSelf: 'flex-start', marginLeft: -t.spacing.sm },
    question: { gap: t.spacing.md, marginTop: t.spacing.md },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs },
    reply: { gap: t.spacing.lg },
    actions: { gap: t.spacing.xxs },
  });
