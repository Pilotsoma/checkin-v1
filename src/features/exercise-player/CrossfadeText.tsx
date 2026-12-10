import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Text } from '@/components/Text';
import { motion, type TextVariant } from '@/theme';

/** Swaps text with a soft crossfade (the breathing phase label). */
export function CrossfadeText({ text, variant = 'heading' }: { text: string; variant?: TextVariant }) {
  const [pair, setPair] = useState<{ current: string; previous: string | null }>({ current: text, previous: null });
  const p = useSharedValue(1);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPair((prev) => ({ current: text, previous: prev.current }));
    p.value = 0;
    p.value = withTiming(1, { duration: motion.duration.calm, easing: motion.easing.out });
  }, [text, p]);

  const inStyle = useAnimatedStyle(() => ({ opacity: p.value }));
  const outStyle = useAnimatedStyle(() => ({ opacity: 1 - p.value }));

  return (
    <View>
      {pair.previous !== null ? (
        <Animated.View style={[StyleSheet.absoluteFill, outStyle]} aria-hidden>
          <Text variant={variant} align="center">
            {pair.previous}
          </Text>
        </Animated.View>
      ) : null}
      <Animated.View style={inStyle}>
        <Text variant={variant} align="center">
          {pair.current}
        </Text>
      </Animated.View>
    </View>
  );
}
