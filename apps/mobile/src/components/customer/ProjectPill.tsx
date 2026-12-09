import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Colors, FontFamily, Radius, Spacing } from '../../theme';
import { Text } from '../ui';

interface ProjectPillProps {
  label: string;
  onPress?: () => void;
}

/** The delivery area, e.g. "Deliver to 110001"; tapping it changes the area. */
export function ProjectPill({ label, onPress }: ProjectPillProps) {
  return (
    <Pressable
      style={styles.pill}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}. Change area`}
    >
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"
          stroke={Colors.primary}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx="12" cy="10" r="2.5" stroke={Colors.primary} strokeWidth={2.2} />
      </Svg>
      <Text variant="caption" color={Colors.text} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.xs + 2,
    minHeight: 36,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.inter.semibold,
  },
});
