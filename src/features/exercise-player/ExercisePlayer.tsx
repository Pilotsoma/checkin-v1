import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { Pause, Play, RotateCcw, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { DraftTag } from '@/components/Tag';
import { Text } from '@/components/Text';
import { exercisesById } from '@/lib/content';
import type { Exercise, Step } from '@/lib/content-schema';
import { copy, fill } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';
import { BreathStepView } from './BreathStepView';
import { Completion } from './Completion';
import { AudioStepView, PromptStepView, TextStepView, TimerStepView } from './Steps';
import { useVoice } from './useVoice';

/** One player for every exercise in content/exercises: it just runs the steps in order. */
export function ExercisePlayer({ id }: { id: string }) {
  const exercise = exercisesById.get(id);
  if (!exercise) return <NotFound />;
  return <Player exercise={exercise} />;
}

const runsOnItsOwn = (step?: Step) => step?.type === 'breath' || step?.type === 'timer';

function Player({ exercise }: { exercise: Exercise }) {
  useKeepAwake();
  const s = useStyles(styles);
  const voice = useVoice();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0); // bump to start over
  const [done, setDone] = useState<null | 'finished' | 'ended'>(null);

  const step = exercise.steps[index];
  const total = exercise.steps.length;

  const next = useCallback(() => {
    voice.stop();
    setPaused(false);
    if (index + 1 >= total) setDone('finished');
    else setIndex(index + 1);
  }, [index, total, voice]);

  const restart = () => {
    voice.stop();
    setPaused(false);
    setIndex(0);
    setRun((r) => r + 1);
  };

  const end = () => {
    voice.stop();
    setDone('ended');
  };

  if (done) return <Completion exercise={exercise} endedEarly={done === 'ended'} />;
  if (!step) return null;

  const auto = runsOnItsOwn(step);

  return (
    <Screen
      headerLeft={<IconButton icon={X} label={copy.player.endA11y} onPress={end} />}
      headerCenter={<StepBars index={index} total={total} />}
      scroll={!auto}
      footer={
        <View style={s.controls}>
          <View style={s.secondary}>
            {auto ? (
              <IconButton
                icon={paused ? Play : Pause}
                label={paused ? copy.player.resume : copy.player.pause}
                onPress={() => {
                  if (!paused) voice.stop();
                  setPaused((p) => !p);
                }}
                outlined
              />
            ) : null}
            <IconButton icon={RotateCcw} label={copy.player.restart} onPress={restart} outlined />
          </View>
          {auto ? (
            paused ? (
              <Text variant="label" color="textSoft">
                {copy.player.paused}
              </Text>
            ) : null
          ) : (
            <Button label={index + 1 >= total ? copy.common.done : copy.player.next} onPress={next} />
          )}
        </View>
      }
    >
      <View key={`${run}-${index}`} style={s.body}>
        {index === 0 ? <DraftTag status={exercise.reviewStatus} /> : null}
        {step.type === 'breath' ? (
          <BreathStepView step={step} paused={paused} onDone={next} voice={voice} />
        ) : step.type === 'timer' ? (
          <TimerStepView step={step} paused={paused} onDone={next} voice={voice} />
        ) : step.type === 'prompt' ? (
          <PromptStepView step={step} voice={voice} />
        ) : step.type === 'audio' ? (
          <AudioStepView step={step} voice={voice} />
        ) : (
          <TextStepView step={step} voice={voice} />
        )}
      </View>
    </Screen>
  );
}

function StepBars({ index, total }: { index: number; total: number }) {
  const s = useStyles(styles);
  if (total < 2) return null;
  return (
    <View style={s.bars} accessible accessibilityLabel={fill(copy.player.progressA11y, { n: index + 1, total })}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[s.bar, i <= index && s.barOn]} />
      ))}
    </View>
  );
}

function NotFound() {
  return (
    <Screen back footer={<Button label={copy.complete.home} block onPress={() => router.dismissTo('/')} />}>
      <Text variant="title">{copy.player.notFound}</Text>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    body: { flex: 1, gap: t.spacing.md },
    controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing.md },
    secondary: { flexDirection: 'row', gap: t.spacing.xs },
    bars: { flexDirection: 'row', gap: t.spacing.xxs, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 180 },
    bar: {
      width: t.spacing.md,
      height: t.spacing.xxs,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.line,
    },
    barOn: { backgroundColor: t.colors.text },
  });
