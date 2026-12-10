import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FadeInRise } from '@/components/FadeInRise';
import { IconButton } from '@/components/IconButton';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { situationLabel } from '@/lib/content';
import { copy } from '@/lib/copy';
import { formatWhen } from '@/lib/dates';
import { useHaptics } from '@/lib/haptics';
import { useStore } from '@/lib/store';
import type { HistoryItem } from '@/lib/storage';
import { useStyles, type Theme } from '@/theme';

/** Saved vents and finished exercises, newest first. Nothing here leaves the device. */
export function SavedScreen() {
  const s = useStyles(styles);
  const { history, removeHistoryItem } = useStore();
  const [pending, setPending] = useState<HistoryItem | null>(null);

  return (
    <Screen back>
      <View style={s.stack}>
        <View style={s.intro}>
          <FadeInRise index={0}>
            <Text variant="title" accessibilityRole="header">
              {copy.saved.title}
            </Text>
          </FadeInRise>
          <FadeInRise index={1}>
            <Text color="textSoft">{history.length ? copy.saved.deleteHint : copy.saved.subtitle}</Text>
          </FadeInRise>
        </View>

        {history.length === 0 ? (
          <FadeInRise index={2}>
            <Text variant="lead" color="textSoft">
              {copy.saved.empty}
            </Text>
          </FadeInRise>
        ) : (
          <View style={s.list}>
            {history.map((item, i) => (
              <FadeInRise key={item.id} index={Math.min(i + 2, 10)}>
                <Row item={item} onDelete={() => setPending(item)} />
              </FadeInRise>
            ))}
          </View>
        )}
      </View>

      <ConfirmDialog
        visible={!!pending}
        title={copy.saved.confirmTitle}
        body={copy.saved.confirmBody}
        confirmLabel={copy.common.delete}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) removeHistoryItem(pending.id);
          setPending(null);
        }}
      />
    </Screen>
  );
}

function Row({ item, onDelete }: { item: HistoryItem; onDelete: () => void }) {
  const s = useStyles(styles);
  const haptics = useHaptics();
  const isVent = item.kind === 'vent';
  const title = isVent ? (item.entries[0] ?? '') : item.title;
  const detail = isVent
    ? item.situations.map(situationLabel).join(' · ')
    : item.feeling
      ? copy.saved.felt[item.feeling]
      : '';

  return (
    <View style={s.rowWrap}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${isVent ? copy.saved.vent : copy.saved.exercise}, ${formatWhen(item.createdAt)}. ${title}`}
        accessibilityHint={copy.saved.deleteHint}
        accessibilityActions={[{ name: 'delete', label: copy.saved.deleteA11y }]}
        onAccessibilityAction={(e) => e.nativeEvent.actionName === 'delete' && onDelete()}
        delayLongPress={450}
        onLongPress={() => {
          haptics.tap();
          onDelete();
        }}
        onPress={() =>
          isVent
            ? router.push({ pathname: '/saved/[id]', params: { id: item.id } })
            : router.push({ pathname: '/exercise/[id]', params: { id: item.exerciseId } })
        }
        style={s.row}
      >
        <Text variant="overline" color="textSoft">
          {(isVent ? copy.saved.vent : copy.saved.exercise).toUpperCase()} · {formatWhen(item.createdAt)}
        </Text>
        <Text variant={isVent ? 'body' : 'bodyStrong'} numberOfLines={3}>
          {title}
        </Text>
        {detail ? (
          <Text variant="small" color="textSoft">
            {detail}
          </Text>
        ) : null}
      </PressableScale>
      <IconButton icon={Trash2} label={copy.saved.deleteA11y} onPress={onDelete} style={s.trash} />
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.xl },
    intro: { gap: t.spacing.xs },
    list: { gap: t.spacing.sm },
    rowWrap: { position: 'relative' },
    row: {
      gap: t.spacing.xs,
      padding: t.spacing.lg,
      paddingRight: t.spacing.xxl + t.spacing.xs,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    trash: { position: 'absolute', top: t.spacing.xs, right: t.spacing.xs },
  });
