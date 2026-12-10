import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { X } from 'lucide-react-native';

import { copy } from '@/lib/copy';
import { useStyles, useTheme, type Theme } from '@/theme';
import { IconButton } from './IconButton';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  accessibilityLabel: string;
};

/** Bottom sheet: rises with the default spring over a soft scrim (fades with Reduce Motion). */
export function Sheet({ visible, onClose, children, accessibilityLabel }: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const p = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      p.value = reduced ? withTiming(1, { duration: t.motion.duration.enter }) : withSpring(1, t.motion.spring);
    } else if (mounted) {
      p.value = withTiming(0, { duration: t.motion.duration.enter, easing: t.motion.easing.out }, (done) => {
        if (done) scheduleOnRN(setMounted, false);
      });
    }
  }, [visible, mounted, p, reduced, t]);

  const scrim = useAnimatedStyle(() => ({ opacity: p.value }));
  const panel = useAnimatedStyle(() => ({
    opacity: reduced ? p.value : 1,
    transform: reduced ? [] : [{ translateY: (1 - p.value) * 480 }],
  }));

  if (!mounted) return null;

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.root}>
        <Animated.View style={[StyleSheet.absoluteFill, s.scrim, scrim]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={copy.common.close}
          />
        </Animated.View>
        <Animated.View
          style={[s.panel, { paddingBottom: insets.bottom + t.spacing.lg }, panel]}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          role="dialog"
          aria-modal
        >
          <View style={s.handle} />
          <IconButton icon={X} label={copy.common.close} onPress={onClose} style={s.close} />
          <ScrollView bounces={false} contentContainerStyle={s.content}>
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
    scrim: { backgroundColor: t.colors.scrim },
    panel: {
      width: '100%',
      maxWidth: t.maxContentWidth + t.spacing.screen * 2,
      maxHeight: '88%',
      backgroundColor: t.colors.surface,
      borderTopLeftRadius: t.radii.card + t.spacing.xxs,
      borderTopRightRadius: t.radii.card + t.spacing.xxs,
      paddingTop: t.spacing.sm,
      ...t.shadow.raised,
    },
    handle: {
      alignSelf: 'center',
      width: t.spacing.xl + t.spacing.xxs,
      height: t.spacing.xxs,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.line,
    },
    close: { position: 'absolute', right: t.spacing.sm, top: t.spacing.sm, zIndex: 1 },
    content: { paddingHorizontal: t.spacing.screen, paddingTop: t.spacing.lg },
  });
