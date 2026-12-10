import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme';

type Props = {
  children: ReactNode;
  /** position in the stagger: item n waits n × 40ms */
  index?: number;
  /** extra wait before this group starts */
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Screen content enters with a short fade-and-rise (10px, 280ms, 40ms stagger).
 * With Reduce Motion it only fades.
 */
export function FadeInRise({ children, index = 0, delay = 0, style }: Props) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withDelay(
      delay + index * motion.enter.stagger,
      withTiming(1, { duration: motion.duration.enter, easing: motion.easing.out }),
    );
  }, [p, index, delay]);

  const animated = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: reduced ? [] : [{ translateY: (1 - p.value) * motion.enter.rise }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
