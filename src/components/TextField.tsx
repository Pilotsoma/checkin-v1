import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme';

type Props = TextInputProps & { accessibilityLabel: string; ref?: Ref<ComponentRef<typeof TextInput>> };

/** Single-line input. Radius 12, hairline border that firms up on focus. */
export function TextField({ style, onFocus, onBlur, ref, ...rest }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={t.colors.textSoft}
      selectionColor={t.colors.accent}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[s.input, focused && s.focused, style]}
      {...rest}
    />
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    input: {
      ...t.text.body,
      color: t.colors.text,
      minHeight: t.hitTarget + t.spacing.xxs,
      paddingHorizontal: t.spacing.md,
      borderRadius: t.radii.input,
      borderWidth: t.borderWidth.strong,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
      // the border firms up on focus instead of the browser's outline
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    focused: { borderColor: t.colors.lineStrong },
  });
