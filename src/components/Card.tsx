import { StyleSheet, View, type ViewProps } from 'react-native';

import { useStyles, type Theme } from '@/theme';

type Props = ViewProps & { raised?: boolean; tinted?: boolean };

/** Flat surface with a hairline border. `raised` adds the single soft shadow token. */
export function Card({ raised, tinted, style, ...rest }: Props) {
  const s = useStyles(styles);
  return <View style={[s.card, tinted && s.tinted, raised && s.raised, style]} {...rest} />;
}

const styles = (t: Theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: t.colors.surface,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      padding: t.spacing.lg,
    },
    tinted: { backgroundColor: t.colors.surfaceTint, borderColor: 'transparent' },
    raised: { ...t.shadow.raised, borderColor: 'transparent' },
  });
