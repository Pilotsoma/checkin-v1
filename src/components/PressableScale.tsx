import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** how far it shrinks while pressed (default 0.97) */
  pressedScale?: number;
};

/** Pressable that settles to 0.97 on press with the default spring (a soft fade with Reduce Motion). */
export function PressableScale({
  style,
  pressedScale = motion.press.scale,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const pressed = useSharedValue(0);

  const animated = useAnimatedStyle(() =>
    reduced
      ? { opacity: 1 - pressed.value * 0.25 }
      : { transform: [{ scale: 1 - pressed.value * (1 - pressedScale) }] },
  );

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={(e) => {
        pressed.value = reduced ? withTiming(1, { duration: motion.duration.tap }) : withSpring(1, motion.spring);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = reduced ? withTiming(0, { duration: motion.duration.tap }) : withSpring(0, motion.spring);
        onPressOut?.(e);
      }}
      style={[style, animated]}
      {...rest}
    />
  );
}
