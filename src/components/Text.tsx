import { Text as RNText, type TextProps } from 'react-native';

import { useTheme, type SemanticColors, type TextVariant } from '@/theme';

type Props = TextProps & {
  variant?: TextVariant;
  color?: keyof SemanticColors;
  align?: 'left' | 'center' | 'right';
};

/** The only text component. Pick a variant from the type scale; never set fontSize by hand. */
export function Text({ variant = 'body', color = 'text', align, style, ...rest }: Props) {
  const t = useTheme();
  return (
    <RNText
      maxFontSizeMultiplier={t.maxFontScale[variant] ?? 2}
      {...rest}
      style={[t.text[variant], { color: t.colors[color] }, align && { textAlign: align }, style]}
    />
  );
}
