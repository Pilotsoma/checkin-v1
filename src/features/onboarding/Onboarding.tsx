import { router } from 'expo-router';
import { ArrowRight, PenLine, Wind } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { CrisisResources } from '@/components/CrisisResources';
import { FadeInRise } from '@/components/FadeInRise';
import { useHelp } from '@/components/Help';
import { HeartMark } from '@/components/HeartMark';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { copy, fill } from '@/lib/copy';
import { detectCrisis } from '@/lib/crisis';
import { useStore } from '@/lib/store';
import { useStyles, useTheme, type Theme } from '@/theme';

const SCREENS = 3; // welcome, how it works, the honest part (+ the optional name)

export function Onboarding() {
  const t = useTheme();
  const s = useStyles(styles);
  const { updateSettings } = useStore();
  const { openHelp } = useHelp();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  // The welcome screen sits on the brand's sky-blue field; the rest fade to the calm app background.
  const sky = useSharedValue(1);
  useEffect(() => {
    sky.value = withTiming(step === 0 ? 1 : 0, { duration: t.motion.duration.calm, easing: t.motion.easing.out });
  }, [step, sky, t]);
  const skyStyle = useAnimatedStyle(() => ({ opacity: sky.value }));

  const finish = (withName: boolean) => {
    const clean = withName ? name.trim() : '';
    if (clean && detectCrisis(clean).matched) {
      openHelp();
      return;
    }
    updateSettings({ name: clean, onboarded: true });
    router.replace('/');
  };

  const footer = (
    <View style={s.footer}>
      <Dots step={Math.min(step, SCREENS - 1)} onSky={step === 0} />
      {step === 0 ? (
        <Button label={copy.common.next} variant="inverse" icon={ArrowRight} onPress={() => setStep(1)} />
      ) : step === 1 ? (
        <Button label={copy.common.next} icon={ArrowRight} onPress={() => setStep(2)} />
      ) : step === 2 ? (
        <Button label={copy.onboarding.gotIt} onPress={() => setStep(3)} />
      ) : (
        <View style={s.footerActions}>
          <Button label={copy.common.skip} variant="quiet" onPress={() => finish(false)} />
          <Button label={copy.onboarding.start} onPress={() => finish(true)} />
        </View>
      )}
    </View>
  );

  return (
    <View style={s.root}>
      <Animated.View style={[StyleSheet.absoluteFill, s.sky, skyStyle]} pointerEvents="none" />
      <Screen
        transparent
        back={step > 0 ? () => setStep(step - 1) : undefined}
        footer={<FadeInRise delay={step === 0 && !reduced ? 1700 : 0}>{footer}</FadeInRise>}
      >
        <View key={step} style={s.body}>
          {step === 0 ? <Welcome /> : null}
          {step === 1 ? <HowItWorks /> : null}
          {step === 2 ? <Honest /> : null}
          {step === 3 ? (
            <View style={s.stack}>
              <FadeInRise index={0}>
                <Text variant="title" accessibilityRole="header">
                  {copy.onboarding.nameTitle}
                </Text>
              </FadeInRise>
              <FadeInRise index={1}>
                <Text color="textSoft">{copy.onboarding.nameBody}</Text>
              </FadeInRise>
              <FadeInRise index={2}>
                <TextField
                  value={name}
                  onChangeText={setName}
                  placeholder={copy.onboarding.namePlaceholder}
                  accessibilityLabel={copy.onboarding.nameA11y}
                  autoComplete="given-name"
                  textContentType="givenName"
                  autoCapitalize="words"
                  returnKeyType="done"
                  maxLength={40}
                  onSubmitEditing={() => finish(true)}
                  autoFocus
                />
              </FadeInRise>
            </View>
          ) : null}
        </View>
      </Screen>
    </View>
  );
}

/** Screen 1: the heart draws itself in, then the wordmark fades up. */
function Welcome() {
  const t = useTheme();
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const draw = useSharedValue(reduced ? 1 : 0);
  const fillP = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      fillP.value = withTiming(1, { duration: t.motion.duration.calm });
      return;
    }
    draw.value = withDelay(200, withTiming(1, { duration: 1400, easing: t.motion.easing.inOut }));
    fillP.value = withDelay(1350, withTiming(1, { duration: t.motion.duration.calm, easing: t.motion.easing.out }));
  }, [draw, fillP, reduced, t]);

  const heartFade = useAnimatedStyle(() => ({ opacity: reduced ? fillP.value : 1 }));

  return (
    <View style={s.welcome}>
      <Animated.View
        style={[s.heart, heartFade]}
        accessible
        accessibilityRole="image"
        accessibilityLabel={copy.app.heartA11y}
      >
        <HeartMark size={128} draw={draw} fill={fillP} />
      </Animated.View>
      <FadeInRise delay={reduced ? 200 : 1450}>
        <Text style={s.wordmark} accessibilityRole="header">
          {copy.app.name}
        </Text>
      </FadeInRise>
      <FadeInRise delay={reduced ? 260 : 1550}>
        <Text variant="lead" style={s.onSky}>
          {copy.onboarding.welcomeLine}
        </Text>
      </FadeInRise>
    </View>
  );
}

function HowItWorks() {
  const t = useTheme();
  const s = useStyles(styles);
  const rows = [
    { icon: PenLine, title: copy.onboarding.howVentTitle, body: copy.onboarding.howVent },
    { icon: Wind, title: copy.onboarding.howTherapyTitle, body: copy.onboarding.howTherapy },
  ];
  return (
    <View style={s.stack}>
      <FadeInRise index={0}>
        <Text variant="title" accessibilityRole="header">
          {copy.onboarding.howTitle}
        </Text>
      </FadeInRise>
      <View style={s.ways}>
        {rows.map((r, i) => (
          <FadeInRise key={r.title} index={i + 1} style={s.way}>
            <View style={s.wayIcon}>
              <r.icon size={t.icon.size.md} color={t.colors.text} strokeWidth={t.icon.strokeWidth} />
            </View>
            <View style={s.wayText}>
              <Text variant="bodyStrong">{r.title}</Text>
              <Text color="textSoft">{r.body}</Text>
            </View>
          </FadeInRise>
        ))}
      </View>
    </View>
  );
}

function Honest() {
  const s = useStyles(styles);
  return (
    <View style={s.stack}>
      <FadeInRise index={0}>
        <Text variant="title" accessibilityRole="header">
          {copy.onboarding.honestTitle}
        </Text>
      </FadeInRise>
      <FadeInRise index={1}>
        <Text variant="lead">{copy.onboarding.honestBody}</Text>
      </FadeInRise>
      <FadeInRise index={2}>
        <CrisisResources />
      </FadeInRise>
    </View>
  );
}

function Dots({ step, onSky }: { step: number; onSky: boolean }) {
  const s = useStyles(styles);
  return (
    <View
      style={s.dots}
      accessible
      accessibilityLabel={fill(copy.onboarding.stepA11y, { n: step + 1, total: SCREENS })}
    >
      {Array.from({ length: SCREENS }, (_, i) => (
        <View key={i} style={[s.dot, onSky && s.dotOnSky, i === step && (onSky ? s.dotActiveOnSky : s.dotActive)]} />
      ))}
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.bg },
    sky: { backgroundColor: t.palette.sky },
    body: { flex: 1 },
    stack: { gap: t.spacing.lg, paddingTop: t.spacing.lg },
    welcome: { flex: 1, justifyContent: 'center', gap: t.spacing.md, paddingBottom: t.spacing.xxl },
    heart: { marginLeft: -t.spacing.md, marginBottom: t.spacing.xs },
    wordmark: {
      fontFamily: t.fontFamily.wordmark,
      fontSize: t.fontSize.display,
      lineHeight: Math.round(t.fontSize.display * 1.1),
      letterSpacing: -1,
      color: t.palette.ink,
    },
    onSky: { color: t.palette.ink },
    ways: { gap: t.spacing.xl, marginTop: t.spacing.xs },
    way: { flexDirection: 'row', gap: t.spacing.md, alignItems: 'flex-start' },
    wayIcon: {
      width: t.hitTarget,
      height: t.hitTarget,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.surfaceTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wayText: { flex: 1, gap: t.spacing.xxs },
    footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing.md },
    footerActions: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
    dots: { flexDirection: 'row', gap: t.spacing.xs },
    dot: { width: t.spacing.xs, height: t.spacing.xs, borderRadius: t.radii.pill, backgroundColor: t.colors.line },
    dotActive: { width: t.spacing.lg, backgroundColor: t.colors.text },
    dotOnSky: { backgroundColor: 'rgba(18, 35, 58, 0.25)' },
    dotActiveOnSky: { width: t.spacing.lg, backgroundColor: t.palette.ink },
  });
