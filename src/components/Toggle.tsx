import { StyleSheet, Switch, View } from 'react-native';

import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import { Text } from './Text';

type Props = { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void };

/** A settings row with a label, a one-line hint, and a switch. */
export function Toggle({ label, hint, value, onChange }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  return (
    <View style={s.row}>
      <View style={s.text}>
        <Text variant="bodyStrong">{label}</Text>
        {hint ? (
          <Text variant="small" color="textSoft">
            {hint}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => {
          haptics.tap();
          onChange(v);
        }}
        accessibilityLabel={label}
        accessibilityHint={hint}
        trackColor={{ false: t.colors.line, true: t.colors.accent }}
        thumbColor={t.palette.cloud}
        ios_backgroundColor={t.colors.line}
        {...({ activeThumbColor: t.palette.cloud } as object)}
      />
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      minHeight: t.hitTarget + t.spacing.md,
      paddingVertical: t.spacing.md,
    },
    text: { flex: 1, gap: t.spacing.xxs },
  });
