import type { ViewStyle } from 'react-native';

/**
 * One shadow token: low, wide, navy-tinted. Used rarely (raised cards,
 * sheets). Most surfaces are flat with a 1px line border instead.
 */
export const raised = (shadowColor: string): ViewStyle => ({
  boxShadow: `0px 10px 28px ${shadowColor}`,
});
