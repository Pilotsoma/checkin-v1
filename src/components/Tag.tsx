import { StyleSheet, View } from 'react-native';

import { copy } from '@/lib/copy';
import { useStyles, type Theme } from '@/theme';
import { Text } from './Text';

type Props = { label: string; tone?: 'soft' | 'outline' };

/** Small label: "2 min", "Breathing", "CBT". */
export function Tag({ label, tone = 'soft' }: Props) {
  const s = useStyles(styles);
  return (
    <View style={[s.tag, tone === 'outline' && s.outline]}>
      <Text variant="caption" color="textSoft">
        {label}
      </Text>
    </View>
  );
}

/** Dev-only reminder that a content item hasn't been professionally reviewed yet. */
export function DraftTag({ status }: { status: 'draft' | 'reviewed' }) {
  const s = useStyles(styles);
  if (!__DEV__ || status !== 'draft') return null;
  return (
    <View style={[s.tag, s.draft]} accessibilityLabel={copy.common.draftTag}>
      <Text variant="caption" color="textSoft">
        {copy.common.draftTag}
      </Text>
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    tag: {
      alignSelf: 'flex-start',
      paddingHorizontal: t.spacing.xs + t.spacing.xxs / 2,
      paddingVertical: t.spacing.xxs / 2,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.surfaceTint,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
    },
    draft: {
      backgroundColor: 'transparent',
      borderWidth: t.borderWidth.hairline,
      borderStyle: 'dashed',
      borderColor: t.colors.textSoft,
    },
  });
