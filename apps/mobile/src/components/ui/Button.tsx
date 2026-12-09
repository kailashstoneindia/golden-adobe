import {
  Platform,
  Pressable,
  StyleSheet,
  Text as RNText,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, FontFamily, Radius, Spacing } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'disabled';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Visual style of the button. Defaults to `primary`. */
  variant?: ButtonVariant;
  /** Button label. */
  title: string;
  /** Stretches the button to fill the available width. */
  fullWidth?: boolean;
  /** Disables interaction; also forces the `disabled` visual treatment. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Themed button supporting the four design-system variants: flat terracotta
 * primary, terracotta outline secondary, quiet text ghost. Poppins 600 label;
 * at least 52 px tall for comfortable tapping.
 */
export function Button({
  variant = 'primary',
  title,
  fullWidth = false,
  disabled = false,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || variant === 'disabled';
  const effectiveVariant: ButtonVariant = isDisabled ? 'disabled' : variant;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        containerStyles[effectiveVariant],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && pressedStyles[effectiveVariant],
        style,
      ]}
      {...rest}
    >
      {effectiveVariant === 'ghost' ? (
        <View style={styles.ghostInner}>
          <RNText style={[styles.label, labelStyles[effectiveVariant]]}>{title}</RNText>
        </View>
      ) : (
        <RNText style={[styles.label, labelStyles[effectiveVariant]]}>{title}</RNText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    minHeight: 52,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  ghostInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FontFamily.poppins.semibold,
    fontSize: 15,
    ...Platform.select({ android: { includeFontPadding: false }, default: {} }),
  },
});

const containerStyles = StyleSheet.create({
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    minHeight: 44,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  disabled: {
    backgroundColor: Colors.border,
  },
});

const pressedStyles = StyleSheet.create({
  primary: {
    backgroundColor: Colors.primaryDark,
  },
  secondary: {
    backgroundColor: Colors.primarySoft,
  },
  ghost: {
    opacity: 0.6,
  },
  disabled: {},
});

const labelStyles = StyleSheet.create({
  primary: {
    color: Colors.white,
  },
  secondary: {
    color: Colors.primary,
  },
  ghost: {
    color: Colors.textMuted,
  },
  disabled: {
    color: Colors.textMuted,
  },
});
