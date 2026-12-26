import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Role } from '@golden-abode/types';

import { useAuth } from '../../hooks/auth';
import { useCartQuery } from '../../hooks/cart';
import { Colors, FontFamily, Radius, Spacing } from '../../theme';
import { Text } from '../ui';
import { getTabsForRole } from './tab-config';

interface TabRoute {
  key: string;
  name: string;
}

interface BottomTabBarProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  navigation: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string) => void;
  };
}

export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const { user } = useAuth();
  const tabs = getTabsForRole(user?.role);
  // Distinct products, not units: 40 boxes of one tile is one line in the cart.
  const cartQuery = useCartQuery(user?.role === Role.CUSTOMER);
  const cartCount = cartQuery.data?.items.length ?? 0;

  return (
    <View style={styles.wrapper}>
      <SafeAreaView edges={['bottom']} style={styles.safeArea}>
        <View style={styles.bar}>
          {tabs.map((tab) => {
            const routeIndex = state.routes.findIndex(
              (route: TabRoute) => route.name === tab.routeName,
            );
            if (routeIndex === -1) {
              return null;
            }

            const isFocused = state.index === routeIndex;
            const color = isFocused ? Colors.primary : Colors.textMuted;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: state.routes[routeIndex].key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(tab.routeName);
              }
            };

            return (
              <Pressable
                key={tab.routeName}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={
                  tab.routeName === 'cart' && cartCount > 0
                    ? `${tab.label}, ${cartCount} item${cartCount === 1 ? '' : 's'}`
                    : tab.label
                }
                onPress={onPress}
                style={styles.item}
              >
                <View>
                  <tab.Icon color={color} />
                  {tab.routeName === 'cart' && cartCount > 0 ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
                    </View>
                  ) : null}
                </View>
                <Text variant="caption" style={[styles.label, { color }]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  safeArea: {
    backgroundColor: Colors.white,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: Spacing.sm + 2,
    paddingBottom: Spacing.xs + 2,
    paddingHorizontal: Spacing.xs + 2,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    borderWidth: 1.5,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: FontFamily.inter.semibold,
    fontSize: 10,
    lineHeight: 12,
    color: Colors.white,
  },
  label: {
    fontFamily: FontFamily.inter.medium,
    fontSize: 11,
    lineHeight: 14,
  },
});
