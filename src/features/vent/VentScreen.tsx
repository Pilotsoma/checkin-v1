import { router } from 'expo-router';
import { ArrowUp, Bookmark, Wind } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { FadeInRise } from '@/components/FadeInRise';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useCheckIn } from '@/features/check-in/CheckInContext';
import { ventResponses } from '@/lib/content';
import { copy } from '@/lib/copy';
import { detectCrisis } from '@/lib/crisis';
import { useHaptics } from '@/lib/haptics';
import { useStore } from '@/lib/store';
import { useStyles, useTheme, type Theme } from '@/theme';
import { CrisisPause } from './CrisisPause';
import { LetItGo } from './LetItGo';
import { initialReplyState, pickReply, typingDelay, type ReplyState } from './replies';
import { TypingIndicator } from './TypingIndicator';

/** The blue left behind by "Let it go", clearing slowly. */
function SkyFade() {
  const t = useTheme();
  const o = useSharedValue(t.scheme === 'dark' ? 0.3 : 0.55);
  useEffect(() => {
    o.value = withTiming(0, { duration: t.motion.duration.calm * 2, easing: t.motion.easing.out });
  }, [o, t]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: t.colors.accent }, style]}
    />
  );
}

type Item = { id: number; from: 'me' | 'reply' | 'crisis'; text: string };
type Phase = 'writing' | 'choosing' | 'releasing' | 'after';

export function VentScreen() {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const { situations } = useCheckIn();
  const { saveVent } = useStore();

  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<Phase>('writing');
  const [saved, setSaved] = useState(false);

  const replyState = useRef<ReplyState>(initialReplyState);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const mine = items.filter((i) => i.from === 'me').map((i) => i.text);

  const send = useCallback(() => {
    const text = draft.trim();
    if (!text || paused) return;
    haptics.tap();
    setDraft('');
    const push = (from: Item['from'], body: string) =>
      setItems((prev) => [...prev, { id: nextId.current++, from, text: body }]);
    push('me', text);

    if (timer.current) clearTimeout(timer.current);

    // Safety first: a crisis match replaces the reply with real people to talk to.
    if (detectCrisis(text).matched) {
      setTyping(false);
      setPaused(true);
      push('crisis', '');
      return;
    }

    setTyping(true);
    timer.current = setTimeout(() => {
      const { reply, state } = pickReply(ventResponses, replyState.current, { situations, message: text });
      replyState.current = state;
      setTyping(false);
      push('reply', reply.text);
      if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(reply.text);
    }, typingDelay());
  }, [draft, paused, haptics, situations]);

  const keepGoing = () => {
    setPaused(false);
    setTimeout(() => input.current?.focus(), 50);
  };

  const finish = () => {
    if (timer.current) clearTimeout(timer.current);
    setTyping(false);
    setPhase('choosing');
  };

  const save = () => {
    saveVent({ situations, entries: mine });
    setSaved(true);
    haptics.success();
    setPhase('after');
  };

  const released = useCallback(() => {
    haptics.success();
    setPhase('after');
  }, [haptics]);

  // --- the "Let it go" moment: full screen, nothing else on it ---------------
  if (phase === 'releasing') {
    return (
      <View style={s.release}>
        <LetItGo text={mine.join(' ')} onDone={released} />
        <Screen transparent scroll={false}>
          <View />
        </Screen>
      </View>
    );
  }

  // --- afterwards: one line, and a gentle offer -------------------------------
  if (phase === 'after') {
    return (
      <View style={s.release}>
        {!saved ? <SkyFade /> : null}
        <Screen
          transparent
          footer={
            <View style={s.afterActions}>
              <Button
                label={copy.vent.offerYes}
                icon={Wind}
                block
                onPress={() => router.replace({ pathname: '/exercise/[id]', params: { id: 'one-slow-minute' } })}
              />
              <Button label={copy.vent.offerNo} variant="quiet" block onPress={() => router.dismissTo('/')} />
            </View>
          }
        >
          <View style={s.after}>
            <FadeInRise index={0}>
              <Text variant="title" accessibilityRole="header">
                {saved ? copy.vent.savedLine : copy.vent.outOfYou}
              </Text>
            </FadeInRise>
            <FadeInRise index={4}>
              <Text variant="lead" color="textSoft">
                {copy.vent.offerBreath}
              </Text>
            </FadeInRise>
          </View>
        </Screen>
      </View>
    );
  }

  // --- choosing: let it go, or save it ----------------------------------------
  if (phase === 'choosing') {
    return (
      <Screen back={() => setPhase('writing')}>
        <View style={s.choose}>
          <FadeInRise index={0}>
            <Text variant="title" accessibilityRole="header">
              {copy.vent.finishTitle}
            </Text>
          </FadeInRise>
          <FadeInRise index={1} style={s.choice}>
            <Button
              label={copy.vent.letItGo}
              block
              onPress={() => setPhase('releasing')}
              accessibilityHint={copy.vent.letItGoHint}
            />
            <Text variant="small" color="textSoft" style={s.choiceHint}>
              {copy.vent.letItGoHint}
            </Text>
          </FadeInRise>
          <FadeInRise index={2} style={s.choice}>
            <Button
              label={copy.vent.saveIt}
              variant="secondary"
              icon={Bookmark}
              block
              onPress={save}
              accessibilityHint={copy.vent.saveItHint}
            />
            <Text variant="small" color="textSoft" style={s.choiceHint}>
              {copy.vent.saveItHint}
            </Text>
          </FadeInRise>
        </View>
      </Screen>
    );
  }

  // --- writing ----------------------------------------------------------------
  const canSend = draft.trim().length > 0 && !paused;
  return (
    <Screen
      back
      scroll={false}
      headerCenter={
        mine.length ? <Button label={copy.vent.finish} variant="quiet" onPress={finish} style={s.done} /> : null
      }
      footer={
        paused ? null : (
          <View style={s.composer}>
            <TextInput
              ref={input}
              value={draft}
              onChangeText={setDraft}
              placeholder={copy.vent.placeholder}
              placeholderTextColor={t.colors.textSoft}
              selectionColor={t.colors.accent}
              accessibilityLabel={copy.vent.inputA11y}
              multiline
              autoFocus
              style={s.input}
              onKeyPress={(e) => {
                // web: Enter sends, Shift+Enter makes a new line
                const ne = e.nativeEvent as { key: string; shiftKey?: boolean };
                if (Platform.OS === 'web' && ne.key === 'Enter' && !ne.shiftKey) {
                  (e as unknown as { preventDefault: () => void }).preventDefault();
                  send();
                }
              }}
            />
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={copy.vent.sendA11y}
              accessibilityState={{ disabled: !canSend }}
              disabled={!canSend}
              onPress={send}
              style={[s.send, !canSend && s.sendOff]}
            >
              <ArrowUp size={t.icon.size.md} color={t.colors.onAccent} strokeWidth={t.icon.strokeWidth + 0.25} />
            </PressableScale>
          </View>
        )
      }
    >
      <ScrollView
        ref={scroller}
        style={s.flex}
        contentContainerStyle={s.thread}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
      >
        {items.length === 0 ? (
          <Text variant="small" color="textSoft">
            {copy.vent.emptyLine}
          </Text>
        ) : null}
        {items.map((item) =>
          item.from === 'me' ? (
            <FadeInRise key={item.id}>
              <Text variant="writing" selectable>
                {item.text}
              </Text>
            </FadeInRise>
          ) : item.from === 'reply' ? (
            <FadeInRise key={item.id} style={s.replyWrap}>
              <View style={s.reply} accessibilityLiveRegion="polite">
                <Text variant="reply">{item.text}</Text>
              </View>
            </FadeInRise>
          ) : (
            <CrisisPause key={item.id} onKeepGoing={keepGoing} />
          ),
        )}
        {typing ? (
          <FadeInRise style={s.replyWrap}>
            <TypingIndicator />
          </FadeInRise>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    release: { flex: 1, backgroundColor: t.colors.bg },
    done: { alignSelf: 'center' },
    thread: { gap: t.spacing.lg, paddingBottom: t.spacing.lg, flexGrow: 1 },
    replyWrap: { paddingLeft: t.spacing.lg, paddingRight: t.spacing.xxl },
    reply: {
      alignSelf: 'flex-start',
      paddingHorizontal: t.spacing.md + 2,
      paddingVertical: t.spacing.sm,
      borderRadius: t.radii.card,
      borderBottomLeftRadius: t.spacing.xs - 2,
      backgroundColor: t.colors.surfaceTint,
    },
    composer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: t.spacing.sm,
      paddingTop: t.spacing.sm,
      borderTopWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    input: {
      ...t.text.writing,
      flex: 1,
      color: t.colors.text,
      minHeight: t.hitTarget,
      maxHeight: 220,
      paddingTop: t.spacing.sm,
      paddingBottom: t.spacing.sm,
      paddingHorizontal: 0,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    send: {
      width: t.hitTarget,
      height: t.hitTarget,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendOff: { opacity: 0.4 },
    choose: { gap: t.spacing.xl, paddingTop: t.spacing.lg },
    choice: { gap: t.spacing.xs },
    choiceHint: { paddingHorizontal: t.spacing.lg },
    after: { flex: 1, justifyContent: 'center', gap: t.spacing.md, paddingBottom: t.spacing.xxxl },
    afterActions: { gap: t.spacing.xxs },
  });
