import {
  Platform,
  StyleSheet,
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, FontFamily, Radius, Spacing } from '../../theme';

/**
 * pending: waiting on someone (amber); info: in progress (terracotta tint);
 * success, error; neutral: quiet facts; verified: solid amber, Verified Ustaad.
 */
export type BadgeVariant = 'pending' | 'success' | 'info' | 'error' | 'neutral' | 'verified';

export interface BadgeProps {
  /** Status this pill represents. Defaults to `info`. */
  variant?: BadgeVariant;
  /** Pill text (e.g. "Dispatched", "Delivered"). */
  label: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Status pill mapping each variant to a semantic color pair from the theme.
 */
export function Badge({ variant = 'info', label, style }: BadgeProps) {
  return (
    <View style={[styles.base, containerStyles[variant], style]}>
      <RNText style={[styles.label, labelStyles[variant]]} numberOfLines={1}>
        {label}
      </RNText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingVertical: Spacing.xs + 1,
    paddingHorizontal: Spacing.md - 2,
  },
  label: {
    fontFamily: FontFamily.inter.semibold,
    fontSize: 12,
    ...Platform.select({ android: { includeFontPadding: false }, default: {} }),
  },
});

const containerStyles = StyleSheet.create({
  pending: { backgroundColor: Colors.accentSoft },
  success: { backgroundColor: Colors.successSoft },
  info: { backgroundColor: Colors.primarySoft },
  error: { backgroundColor: Colors.errorSoft },
  neutral: { backgroundColor: Colors.neutralSoft },
  verified: { backgroundColor: Colors.accent },
});

const labelStyles = StyleSheet.create({
  pending: { color: Colors.accentText },
  success: { color: Colors.success },
  info: { color: Colors.primaryDark },
  error: { color: Colors.errorText },
  neutral: { color: Colors.text },
  verified: { color: Colors.text },
});
