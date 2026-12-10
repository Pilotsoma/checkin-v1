import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { contentErrors } from '@/lib/content';
import { copy } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

/** Dev builds only: lists problems found while validating content/ at startup. */
export function ContentErrors() {
  const [hidden, setHidden] = useState(false);
  const s = useStyles(styles);
  const insets = useSafeAreaInsets();
  if (!__DEV__ || hidden || contentErrors.length === 0) return null;
  return (
    <View style={[s.panel, { top: insets.top + 8 }]} accessibilityRole="alert">
      <Text variant="bodyStrong">{copy.dev.contentErrorsTitle}</Text>
      <Text variant="small" color="textSoft">
        {copy.dev.contentErrorsBody}
      </Text>
      <ScrollView style={s.list}>
        {contentErrors.map((e) => (
          <Text key={e} variant="caption" style={s.mono}>
            • {e}
          </Text>
        ))}
      </ScrollView>
      <Button label={copy.dev.dismiss} variant="secondary" onPress={() => setHidden(true)} />
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    panel: {
      position: 'absolute',
      left: t.spacing.md,
      right: t.spacing.md,
      gap: t.spacing.xs,
      padding: t.spacing.md,
      borderRadius: t.radii.card,
      backgroundColor: t.colors.surface,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.warm,
      ...t.shadow.raised,
    },
    list: { maxHeight: 220 },
    mono: { fontFamily: 'monospace' },
  });
