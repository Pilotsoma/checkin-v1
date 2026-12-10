import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { useId } from 'react';
import Svg, { ClipPath, Defs, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

/** The Check-In heart, drawn in a 100×100 box. */
export const HEART_PATH =
  'M50 82.5 C48.3 82.5 14 62 14 37 C14 24 23.5 16 34 16 C41.5 16 47 20.5 50 26.5 C53 20.5 58.5 16 66 16 C76.5 16 86 24 86 37 C86 62 51.7 82.5 50 82.5 Z';
/** Slightly longer than the measured outline (≈232) so the draw-in fully hides it. */
export const HEART_LENGTH = 240;

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  size: number;
  /** 0 → 1: how much of the outline is drawn. Omit for a fully drawn heart. */
  draw?: SharedValue<number>;
  /** 0 → 1: fill opacity. */
  fill?: SharedValue<number>;
  /** 0 → 1: warm tint over the fill (completion pulse only). */
  warmth?: SharedValue<number>;
  /** 0 → 1: how full the heart is from the bottom (heaviness slider). */
  level?: SharedValue<number>;
  strokeWidth?: number;
};

export function HeartMark({ size, draw, fill, warmth, level, strokeWidth = 6 }: Props) {
  const t = useTheme();
  const clipId = `heart-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const outlineProps = useAnimatedProps(() => ({
    strokeDashoffset: draw ? HEART_LENGTH * (1 - draw.value) : 0,
  }));
  const fillProps = useAnimatedProps(() => ({ fillOpacity: fill ? fill.value : 1 }));
  const warmProps = useAnimatedProps(() => ({ fillOpacity: warmth ? warmth.value : 0 }));
  const levelProps = useAnimatedProps(() => {
    const l = level ? level.value : 0;
    // A rect rising from the bottom of the heart (y=82.5) to the top (y=16).
    const top = 82.5 - l * 66.5;
    return { d: `M0 ${top} L100 ${top} L100 100 L0 100 Z` };
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <AnimatedPath d={HEART_PATH} fill={t.colors.heartFill} animatedProps={fillProps} />
      {level ? (
        <>
          <Defs>
            <ClipPath id={clipId}>
              <Path d={HEART_PATH} />
            </ClipPath>
          </Defs>
          <AnimatedPath animatedProps={levelProps} fill={t.colors.accent} clipPath={`url(#${clipId})`} />
        </>
      ) : null}
      {warmth ? <AnimatedPath d={HEART_PATH} fill={t.colors.warm} animatedProps={warmProps} /> : null}
      <AnimatedPath
        d={HEART_PATH}
        fill="none"
        stroke={t.colors.heartStroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={draw ? [HEART_LENGTH, HEART_LENGTH] : undefined}
        animatedProps={outlineProps}
      />
    </Svg>
  );
}
