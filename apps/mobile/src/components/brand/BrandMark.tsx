import Svg, { Path, Rect } from 'react-native-svg';

import { Colors } from '../../theme';

/**
 * The compact Nirmaan Center mark (roof and N on terracotta), the same shape
 * as the app icon. For headers and small spaces where the full logo can't be read.
 */
export function BrandMark({ size = 36 }: Readonly<{ size?: number }>) {
  return (
    <Svg width={size} height={size} viewBox="0 0 112 112" accessibilityLabel="Nirmaan Center">
      <Rect width={112} height={112} rx={26} fill={Colors.primary} />
      <Path
        d="M28 56 56 32l28 24"
        fill="none"
        stroke={Colors.white}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M41 82V58l30 24V58"
        fill="none"
        stroke={Colors.white}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
