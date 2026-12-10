import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { copy } from '@/lib/copy';
import { useStyles, useTheme, type Theme } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** A small, calm confirm card (works the same on iOS, Android and web). */
export function ConfirmDialog({ visible, title, body, confirmLabel, onConfirm, onCancel }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      p.value = 0;
      p.value = reduced ? withTiming(1, { duration: t.motion.duration.enter }) : withSpring(1, t.motion.spring);
    }
  }, [visible, p, reduced, t]);

  const scrim = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value) }));
  const card = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.value),
    transform: reduced ? [] : [{ translateY: (1 - p.value) * 12 }],
  }));

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onCancel} statusBarTranslucent>
      <View style={s.root}>
        <Animated.View style={[StyleSheet.absoluteFill, s.scrim, scrim]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel={copy.common.cancel}
          />
        </Animated.View>
        <Animated.View style={[s.card, card]} accessibilityViewIsModal role="alertdialog" aria-modal>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          <Text color="textSoft">{body}</Text>
          <View style={s.actions}>
            <Button label={confirmLabel} variant="inverse" onPress={onConfirm} block />
            <Button label={copy.common.cancel} variant="secondary" onPress={onCancel} block />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: t.spacing.screen },
    scrim: { backgroundColor: t.colors.scrim },
    card: {
      width: '100%',
      maxWidth: 420,
      gap: t.spacing.sm,
      padding: t.spacing.lg,
      borderRadius: t.radii.card,
      backgroundColor: t.colors.surface,
      ...t.shadow.raised,
    },
    // Stacked, full width: long labels and large text sizes never wrap awkwardly.
    actions: { alignSelf: 'stretch', gap: t.spacing.xs, marginTop: t.spacing.sm },
  });
