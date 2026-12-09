import { Role } from '@golden-abode/types';
import type { ComponentType } from 'react';

import {
  BrowseIcon,
  CartIcon,
  HomeIcon,
  OrdersIcon,
  ProductsIcon,
  ShopIcon,
  VendorHomeIcon,
  YouIcon,
} from './TabIcons';

export type TabRouteName = 'index' | 'browse' | 'cart' | 'orders' | 'you' | 'products' | 'shop';

interface TabIconProps {
  color: string;
  size?: number;
}

export interface TabItem {
  routeName: TabRouteName;
  label: string;
  Icon: ComponentType<TabIconProps>;
}

const CUSTOMER_TABS: TabItem[] = [
  { routeName: 'index', label: 'Home', Icon: HomeIcon },
  { routeName: 'browse', label: 'Browse', Icon: BrowseIcon },
  { routeName: 'cart', label: 'Cart', Icon: CartIcon },
  { routeName: 'orders', label: 'Orders', Icon: OrdersIcon },
  { routeName: 'you', label: 'You', Icon: YouIcon },
];

const VENDOR_TABS: TabItem[] = [
  { routeName: 'index', label: 'Home', Icon: VendorHomeIcon },
  { routeName: 'products', label: 'Products', Icon: ProductsIcon },
  { routeName: 'orders', label: 'Orders', Icon: OrdersIcon },
  { routeName: 'shop', label: 'Shop', Icon: ShopIcon },
];

const ARTISAN_TABS: TabItem[] = [
  { routeName: 'index', label: 'Home', Icon: HomeIcon },
  { routeName: 'orders', label: 'Jobs', Icon: OrdersIcon },
  { routeName: 'you', label: 'You', Icon: YouIcon },
];

export function getTabsForRole(role?: Role): TabItem[] {
  if (role === Role.VENDOR) {
    return VENDOR_TABS;
  }

  if (role === Role.ARTISAN) {
    return ARTISAN_TABS;
  }

  return CUSTOMER_TABS;
}
