import { StyleSheet, View } from 'react-native';

import { useHaptics } from '@/lib/haptics';
import { useStyles, type Theme } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Option<T extends string> = { value: T; label: string };

/** Pick one of a few options (System / Light / Dark). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  accessibilityLabel: string;
}) {
  const s = useStyles(styles);
  const haptics = useHaptics();
  return (
    <View style={s.track} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <PressableScale
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.label}
            onPress={() => {
              haptics.tap();
              onChange(o.value);
            }}
            style={[s.option, on && s.on]}
          >
            <Text variant="label" color={on ? 'text' : 'textSoft'}>
              {o.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    track: {
      flexDirection: 'row',
      padding: t.spacing.xxs,
      gap: t.spacing.xxs,
      borderRadius: t.radii.pill,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    option: {
      flex: 1,
      minHeight: t.hitTarget - t.spacing.xxs,
      borderRadius: t.radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: t.borderWidth.strong,
      borderColor: 'transparent',
    },
    on: { backgroundColor: t.colors.surfaceTint, borderColor: t.colors.lineStrong },
  });
