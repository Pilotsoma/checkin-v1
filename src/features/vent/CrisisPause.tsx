import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CrisisResources } from '@/components/CrisisResources';
import { FadeInRise } from '@/components/FadeInRise';
import { Text } from '@/components/Text';
import { copy } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';

/**
 * Shown instead of a reply when a message matches the crisis phrase list.
 * Warm, not alarming, and you can keep writing after.
 */
export function CrisisPause({ onKeepGoing }: { onKeepGoing: () => void }) {
  const s = useStyles(styles);
  return (
    <FadeInRise style={s.card}>
      <View accessible accessibilityRole="alert" style={s.intro}>
        <Text variant="heading">{copy.vent.crisisTitle}</Text>
        <Text>{copy.vent.crisisBody}</Text>
      </View>
      <CrisisResources compact />
      <View style={s.after}>
        <Button label={copy.vent.crisisKeepGoing} variant="quiet" onPress={onKeepGoing} style={s.keep} />
        <Text variant="small" color="textSoft">
          {copy.vent.crisisKeepGoingHint}
        </Text>
      </View>
    </FadeInRise>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    card: {
      gap: t.spacing.lg,
      padding: t.spacing.lg,
      borderRadius: t.radii.card,
      backgroundColor: t.colors.surface,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    intro: { gap: t.spacing.xs },
    after: { gap: t.spacing.xxs },
    keep: { marginLeft: -t.spacing.sm },
  });
