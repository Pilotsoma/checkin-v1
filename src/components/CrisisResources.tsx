import { MessageCircle, Phone } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { resources } from '@/lib/content';
import { copy, fill } from '@/lib/copy';
import { actionUrl } from '@/lib/links';
import { useStyles, type Theme } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

/**
 * The crisis lines from content/safety/resources.json, with call/text buttons.
 * Used by the help sheet, onboarding, About, the vent pause and the "worse" check.
 */
export function CrisisResources({ compact }: { compact?: boolean }) {
  const s = useStyles(styles);
  const [failed, setFailed] = useState<string | null>(null);

  const open = async (url: string, number: string) => {
    try {
      await Linking.openURL(url);
      setFailed(null);
    } catch {
      setFailed(number);
    }
  };

  return (
    <View style={compact ? s.listCompact : s.list}>
      {resources.lines.map((line) => (
        <View key={line.id} style={s.line}>
          <Text variant="bodyStrong">{line.name}</Text>
          {!compact ? (
            <Text variant="small" color="textSoft">
              {line.description}
            </Text>
          ) : null}
          <View style={s.actions}>
            {line.actions.map((a) => (
              <Button
                key={a.label}
                label={a.label}
                variant="secondary"
                icon={a.kind === 'call' ? Phone : MessageCircle}
                accessibilityLabel={fill(a.kind === 'call' ? copy.help.callA11y : copy.help.textA11y, {
                  number: a.body ? `${a.body} to ${a.number}` : a.number,
                })}
                accessibilityHint={line.description}
                onPress={() => open(actionUrl(a), a.number)}
              />
            ))}
          </View>
        </View>
      ))}
      {failed ? (
        <Text variant="small" color="textSoft" accessibilityLiveRegion="polite">
          {fill(copy.help.linkFailed, { number: failed })}
        </Text>
      ) : null}
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    list: { gap: t.spacing.lg },
    listCompact: { gap: t.spacing.md },
    line: { gap: t.spacing.xs },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs, marginTop: t.spacing.xxs },
  });
