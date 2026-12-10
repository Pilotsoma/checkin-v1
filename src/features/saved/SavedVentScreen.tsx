import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FadeInRise } from '@/components/FadeInRise';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { situationLabel } from '@/lib/content';
import { copy } from '@/lib/copy';
import { formatWhen } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { useStyles, type Theme } from '@/theme';

export function SavedVentScreen({ id }: { id: string }) {
  const s = useStyles(styles);
  const { history, removeHistoryItem } = useStore();
  const [confirming, setConfirming] = useState(false);
  const item = history.find((h) => h.id === id);

  if (!item || item.kind !== 'vent') {
    return (
      <Screen back>
        <Text color="textSoft">{copy.saved.empty}</Text>
      </Screen>
    );
  }

  return (
    <Screen
      back
      footer={<Button label={copy.common.delete} variant="secondary" block onPress={() => setConfirming(true)} />}
    >
      <View style={s.stack}>
        <FadeInRise index={0} style={s.meta}>
          <Text variant="overline" color="textSoft">
            {copy.saved.vent.toUpperCase()} · {formatWhen(item.createdAt)}
          </Text>
          {item.situations.length ? (
            <Text variant="small" color="textSoft">
              {item.situations.map(situationLabel).join(' · ')}
            </Text>
          ) : null}
        </FadeInRise>
        {item.entries.map((entry, i) => (
          <FadeInRise key={i} index={i + 1}>
            <Text variant="writing" selectable>
              {entry}
            </Text>
          </FadeInRise>
        ))}
      </View>
      <ConfirmDialog
        visible={confirming}
        title={copy.saved.confirmTitle}
        body={copy.saved.confirmBody}
        confirmLabel={copy.common.delete}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          removeHistoryItem(item.id);
          setConfirming(false);
          router.back();
        }}
      />
    </Screen>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    stack: { gap: t.spacing.lg },
    meta: { gap: t.spacing.xxs },
  });
