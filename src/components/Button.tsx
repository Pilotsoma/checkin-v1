import type { ComponentType } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { useHaptics } from '@/lib/haptics';
import { useStyles, useTheme, type Theme } from '@/theme';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  /**
   * primary: the one main action on a screen. secondary: outlined. quiet: text only.
   * inverse: navy pill, for the rare primary action that sits on the sky-blue field.
   */
  variant?: 'primary' | 'secondary' | 'quiet' | 'inverse';
  icon?: ComponentType<LucideProps>;
  disabled?: boolean;
  accessibilityHint?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** stretch to the width of the column */
  block?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled,
  accessibilityHint,
  accessibilityLabel,
  style,
  block,
}: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const haptics = useHaptics();
  const fg =
    variant === 'primary' || (variant === 'inverse' && t.scheme === 'dark')
      ? t.colors.onAccent
      : variant === 'inverse'
        ? t.palette.cloud
        : t.colors.text;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={[s.base, s[variant], block && s.block, disabled && s.disabled, style]}
    >
      <View style={s.row}>
        {Icon ? <Icon size={t.icon.size.sm} color={fg} strokeWidth={t.icon.strokeWidth} /> : null}
        <Text variant="bodyStrong" style={{ color: fg }}>
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    base: {
      minHeight: t.hitTarget + t.spacing.xs,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'flex-start',
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
    primary: { backgroundColor: t.colors.accent },
    inverse: { backgroundColor: t.scheme === 'dark' ? t.palette.nightText : t.palette.ink },
    secondary: {
      backgroundColor: 'transparent',
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.lineStrong,
    },
    quiet: {
      backgroundColor: 'transparent',
      paddingHorizontal: t.spacing.sm,
    },
    block: { alignSelf: 'stretch' },
    disabled: { opacity: 0.45 },
  });
