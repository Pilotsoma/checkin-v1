import type { ComponentType } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { useStyles, useTheme, type Theme } from '@/theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: ComponentType<LucideProps>;
  label: string;
  onPress: () => void;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  /** draw a hairline circle around the icon */
  outlined?: boolean;
  selected?: boolean;
};

/** A 48pt circular icon button. Always has an accessibility label. */
export function IconButton({ icon: Icon, label, onPress, hint, style, outlined, selected }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={4}
      onPress={onPress}
      style={[s.base, outlined && s.outlined, style]}
    >
      <Icon size={t.icon.size.md} color={t.colors.text} strokeWidth={t.icon.strokeWidth} />
    </PressableScale>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    base: {
      width: t.hitTarget,
      height: t.hitTarget,
      borderRadius: t.radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlined: { borderWidth: t.borderWidth.hairline, borderColor: t.colors.line },
  });
