import { StyleSheet, View } from 'react-native';

import { copy, fill } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';

/** Three short bars in the header: where you are in the check-in. */
export function StepProgress({ step }: { step: 1 | 2 | 3 }) {
  const s = useStyles(styles);
  return (
    <View style={s.row} accessible accessibilityLabel={fill(copy.checkIn.stepA11y, { n: step })}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={[s.bar, i <= step && s.on]} />
      ))}
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: t.spacing.xxs },
    bar: { width: t.spacing.lg, height: t.spacing.xxs, borderRadius: t.radii.pill, backgroundColor: t.colors.line },
    on: { backgroundColor: t.colors.text },
  });
