import { router } from 'expo-router';
import { ArrowRight, Bookmark, Clock, Settings } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text as RNText, View } from 'react-native';

import { FadeInRise } from '@/components/FadeInRise';
import { HeartMark } from '@/components/HeartMark';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useCheckIn } from '@/features/check-in/CheckInContext';
import { exercisesById } from '@/lib/content';
import { copy, fill, minutes } from '@/lib/copy';
import { dayPart, formatWhen } from '@/lib/dates';
import { useStore } from '@/lib/store';
import type { HistoryItem } from '@/lib/storage';
import { useStyles, useTheme, type Theme } from '@/theme';

export function HomeScreen() {
  const t = useTheme();
  const s = useStyles(styles);
  const { settings, history, favorites } = useStore();
  const checkIn = useCheckIn();

  const name = settings.name.trim();
  const hello = name ? fill(copy.home.greetingNamed, { name }) : copy.home.greetingPlain;
  const question = copy.home[dayPart(new Date().getHours())];

  const favs = useMemo(() => favorites.map((id) => exercisesById.get(id)).filter((e) => !!e), [favorites]);
  const quick = favs.length ? favs : [exercisesById.get('one-slow-minute')].filter((e) => !!e);
  const recent = history.slice(0, 6);

  const start = () => {
    checkIn.reset();
    router.push('/check-in');
  };

  return (
    <Screen
      headerLeft={
        <View style={s.mark} accessible accessibilityRole="image" accessibilityLabel={copy.app.name}>
          <HeartMark size={36} strokeWidth={7} />
        </View>
      }
    >
      <View style={s.stack}>
        <FadeInRise index={0}>
          <Text variant="display" accessibilityRole="header">
            {hello}
            {'\n'}
            <RNText style={{ color: t.colors.textSoft }}>{question}</RNText>
          </Text>
        </FadeInRise>

        <FadeInRise index={1}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={copy.home.promptA11y}
            accessibilityHint={copy.home.promptHint}
            onPress={start}
            style={s.prompt}
          >
            <View style={s.promptText}>
              <Text variant="heading">{copy.home.prompt}</Text>
              <Text color="textSoft">{copy.home.promptHint}</Text>
            </View>
            <View style={s.promptGo}>
              <ArrowRight size={t.icon.size.md} color={t.colors.onAccent} strokeWidth={t.icon.strokeWidth + 0.25} />
            </View>
          </PressableScale>
        </FadeInRise>

        {recent.length ? (
          <FadeInRise index={2} style={s.section}>
            <Text variant="overline" color="textSoft" accessibilityRole="header">
              {copy.home.recent.toUpperCase()}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.recentRow}
              style={s.bleed}
            >
              {recent.map((item) => (
                <RecentCard key={item.id} item={item} />
              ))}
            </ScrollView>
          </FadeInRise>
        ) : null}

        <FadeInRise index={3} style={s.section}>
          <Text variant="overline" color="textSoft" accessibilityRole="header">
            {(favs.length ? copy.home.goTos : copy.home.oneSlowMinuteHint).toUpperCase()}
          </Text>
          <View style={s.list}>
            {quick.map((ex) => (
              <PressableScale
                key={ex.id}
                accessibilityRole="button"
                accessibilityLabel={`${ex.title}, ${minutes(ex.durationMin)}`}
                onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })}
                style={s.quickRow}
              >
                <View style={s.flex}>
                  <Text variant="bodyStrong">{ex.title}</Text>
                  <Text variant="small" color="textSoft">
                    {minutes(ex.durationMin)}
                  </Text>
                </View>
                <ArrowRight size={t.icon.size.sm} color={t.colors.textSoft} strokeWidth={t.icon.strokeWidth} />
              </PressableScale>
            ))}
          </View>
        </FadeInRise>

        <FadeInRise index={4} style={s.nav}>
          <NavLink icon={Bookmark} label={copy.home.saved} onPress={() => router.push('/saved')} />
          <NavLink icon={Settings} label={copy.home.settings} onPress={() => router.push('/settings')} />
        </FadeInRise>
      </View>
    </Screen>
  );
}

function RecentCard({ item }: { item: HistoryItem }) {
  const t = useTheme();
  const s = useStyles(styles);
  const isVent = item.kind === 'vent';
  const title = isVent ? (item.entries[0] ?? '').slice(0, 80) : item.title;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${isVent ? copy.home.ventSaved : copy.home.exerciseDone}: ${title}, ${formatWhen(item.createdAt)}`}
      onPress={() => router.push('/saved')}
      style={s.recentCard}
    >
      <View style={s.recentMeta}>
        {isVent ? (
          <Bookmark size={14} color={t.colors.textSoft} strokeWidth={t.icon.strokeWidth} />
        ) : (
          <Clock size={14} color={t.colors.textSoft} strokeWidth={t.icon.strokeWidth} />
        )}
        <Text variant="caption" color="textSoft">
          {formatWhen(item.createdAt)}
        </Text>
      </View>
      <Text variant={isVent ? 'small' : 'bodyStrong'} numberOfLines={3}>
        {title}
      </Text>
    </PressableScale>
  );
}

function NavLink({ icon: Icon, label, onPress }: { icon: typeof Bookmark; label: string; onPress: () => void }) {
  const t = useTheme();
  const s = useStyles(styles);
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.navLink}>
      <Icon size={t.icon.size.sm} color={t.colors.text} strokeWidth={t.icon.strokeWidth} />
      <Text variant="label">{label}</Text>
    </PressableScale>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    mark: { paddingLeft: t.spacing.xxs },
    stack: { gap: t.spacing.section, paddingTop: t.spacing.md },
    prompt: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: t.spacing.md,
      minHeight: 152,
      padding: t.spacing.lg,
      borderRadius: t.radii.card,
      backgroundColor: t.colors.surface,
      ...t.shadow.raised,
    },
    promptText: { flex: 1, gap: t.spacing.xs, alignSelf: 'stretch', justifyContent: 'space-between' },
    promptGo: {
      width: t.hitTarget,
      height: t.hitTarget,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    section: { gap: t.spacing.sm },
    bleed: { marginHorizontal: -t.spacing.screen },
    recentRow: { gap: t.spacing.sm, paddingHorizontal: t.spacing.screen },
    recentCard: {
      width: 176,
      minHeight: 112,
      gap: t.spacing.xs,
      padding: t.spacing.md,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    recentMeta: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xxs + 2 },
    list: { borderTopWidth: t.borderWidth.hairline, borderColor: t.colors.line },
    quickRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      minHeight: t.hitTarget + t.spacing.md,
      borderBottomWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    nav: { flexDirection: 'row', gap: t.spacing.xs, marginLeft: -t.spacing.sm },
    navLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      minHeight: t.hitTarget,
      paddingHorizontal: t.spacing.sm,
    },
  });
