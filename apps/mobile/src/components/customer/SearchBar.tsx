import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Colors, Radius, Spacing } from '../../theme';
import { Text } from '../ui';

interface SearchBarProps {
  placeholder?: string;
  onPress?: () => void;
}

/** Tappable search field that opens catalog search. */
export function SearchBar({
  placeholder = 'Search tiles, pipes, paint…',
  onPress,
}: SearchBarProps) {
  return (
    <Pressable
      style={styles.bar}
      onPress={onPress}
      accessibilityRole="search"
      accessibilityLabel={placeholder}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Circle cx="11" cy="11" r="7" stroke={Colors.textMuted} strokeWidth={2} />
        <Path d="m20 20-3.5-3.5" stroke={Colors.textMuted} strokeWidth={2} strokeLinecap="round" />
      </Svg>
      <Text variant="body" color={Colors.textMuted}>
        {placeholder}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    minHeight: 50,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },
});
