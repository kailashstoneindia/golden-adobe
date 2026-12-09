import {
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, Radius } from '../../theme';

// No *.png module declarations exist in this project; `require` is the working
// pattern Metro/Expo expects for static image assets here, `import` fails
// type-check without one.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nirmaanLogo = require('../../../assets/nirmaan-logo.png');

export interface BrandLogoProps {
  /** Logo width in density-independent pixels; the logo is square. */
  size?: number;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
}

/**
 * The Nirmaan Center logo (roof, N and peacock feather, with the English and
 * Hindi name). Its artwork sits on an off-white ground, so it is framed in a
 * white bordered tile on the warm canvas, as in the approved brand board.
 */
export function BrandLogo({ size = 120, style, imageStyle }: BrandLogoProps) {
  return (
    <View style={[styles.tile, { width: size, height: size }, style]}>
      <Image
        source={nirmaanLogo}
        style={[styles.image, imageStyle]}
        resizeMode="cover"
        accessibilityLabel="Nirmaan Center logo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
