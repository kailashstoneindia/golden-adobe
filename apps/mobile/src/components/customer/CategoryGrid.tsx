import { type ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { LAUNCH_CATEGORIES, type LaunchCategory } from '../../constants';
import { Colors, FontFamily, Radius, Spacing } from '../../theme';
import { Text } from '../ui';

type CategoryIconProps = {
  color: string;
  size?: number;
};

type CategoryGridProps = {
  onCategoryPress?: (category: LaunchCategory) => void;
};

const ICON_SIZE = 24;
const STROKE = 1.8;

function TilesIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="8" height="8" rx="1" stroke={color} strokeWidth={STROKE} />
      <Rect x="13" y="3" width="8" height="8" rx="1" stroke={color} strokeWidth={STROKE} />
      <Rect x="3" y="13" width="8" height="8" rx="1" stroke={color} strokeWidth={STROKE} />
      <Rect x="13" y="13" width="8" height="8" rx="1" stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

function PlumbingIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 9h9a3 3 0 0 1 3 3v2M4 6v6M9 9V5h3M16 17v3"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ElectricalIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PaintIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="15" height="6" rx="1.5" stroke={color} strokeWidth={STROKE} />
      <Path
        d="M18 6h2v5h-8v3"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x="10" y="14" width="4" height="7" rx="1" stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

function SanitarywareIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12a7 7 0 0 1 14 0v2H5zM3 14h18v3H3z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LightsIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function HardwareIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m14 7 3 3-9 9H5v-3zM16 5l3 3"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function StoneIcon({ color, size = ICON_SIZE }: CategoryIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 20 8 9l4 6 3-4 6 9z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const CATEGORY_ICONS: Record<LaunchCategory['id'], ComponentType<CategoryIconProps>> = {
  electrical: ElectricalIcon,
  plumbing: PlumbingIcon,
  sanitaryware: SanitarywareIcon,
  hardware: HardwareIcon,
  lights: LightsIcon,
  tiles: TilesIcon,
  paint: PaintIcon,
  stone: StoneIcon,
};

/** Four-up grid of white category tiles (brand rule: cards are white with a border). */
export function CategoryGrid({ onCategoryPress }: CategoryGridProps) {
  return (
    <View style={styles.grid}>
      {LAUNCH_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id];
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityLabel={category.name}
            style={({ pressed }) => [styles.tile, pressed ? styles.tilePressed : null]}
            onPress={() => onCategoryPress?.(category)}
          >
            <Icon color={Colors.text} />
            <Text style={styles.label} numberOfLines={1}>
              {category.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm + 2,
  },
  tile: {
    width: '22.6%',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  tilePressed: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  label: {
    fontFamily: FontFamily.inter.medium,
    fontSize: 11.5,
    color: Colors.text,
    textAlign: 'center',
  },
});
