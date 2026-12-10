import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform } from 'react-native';

import { useStore } from './store';

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Haptics that respect the user's setting and do nothing on web. */
export function useHaptics() {
  const { settings } = useStore();
  const on = supported && settings.haptics;
  return useMemo(
    () => ({
      /** key taps */
      tap: () => on && Haptics.selectionAsync().catch(() => {}),
      /** a breathing phase change: one soft tick */
      phase: () => on && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {}),
      /** finishing something */
      success: () => on && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
    }),
    [on],
  );
}
