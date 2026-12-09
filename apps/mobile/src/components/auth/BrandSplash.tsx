import { Image, StyleSheet, View } from 'react-native';

import { Text } from '../ui';
import { Colors, Spacing } from '../../theme';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const nirmaanLogo = require('../../../assets/nirmaan-logo.png');

/** The logo artwork's own ground colour, so the logo shows without a box. */
export const SPLASH_BACKGROUND = '#F6F4E8';

/**
 * Shown while fonts and the session load. It matches the native splash
 * (same logo, size and background in app.json), so the hand-off is seamless.
 */
export function BrandSplash() {
  return (
    <View style={styles.root}>
      <Image
        source={nirmaanLogo}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="Nirmaan Center"
      />
      <Text variant="body" color={Colors.textMuted} style={styles.tagline}>
        Everything for your home, under one roof
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SPLASH_BACKGROUND,
    paddingHorizontal: Spacing.xxl,
  },
  logo: {
    width: 240,
    height: 240,
  },
  tagline: {
    marginTop: Spacing.lg,
    textAlign: 'center',
  },
});
