import type { ProductListingRow } from '@golden-abode/types';
import { Role } from '@golden-abode/types';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OtherSellersList, ProductImage } from '../../src/components/catalog';
import { Screen } from '../../src/components/layout/Screen';
import { Button, Card, Text } from '../../src/components/ui';
import { APP_CONSTANTS, ERROR_MESSAGES, ROUTES, TOAST_MESSAGES } from '../../src/constants';
import { useAuth } from '../../src/hooks/auth';
import { useAddCartItemMutation } from '../../src/hooks/cart';
import { useProductListingsQuery } from '../../src/hooks/search';
import { useToast } from '../../src/hooks/useToast';
import {
  selectHasSearchLocation,
  useLocationPreferenceStore,
} from '../../src/stores/location-preference.store';
import { useSelectedSearchProductStore } from '../../src/stores/selected-search-product.store';
import { Colors, Radius, Spacing } from '../../src/theme';
import {
  formatCategoryPath,
  formatInr,
  getApiErrorMessage,
  navigateToLocationGate,
} from '../../src/utils';

export default function ProductDetailScreen() {
  const insets = useSafeAreaInsets();
  const selectedProduct = useSelectedSearchProductStore((store) => store.selectedProduct);
  const preference = useLocationPreferenceStore((store) => store.preference);
  const hasSearchLocation = useLocationPreferenceStore(selectHasSearchLocation);
  const listingsQuery = useProductListingsQuery(selectedProduct?.masterProductId ?? null);
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const addCartItem = useAddCartItemMutation();
  const [selectedVendorListingId, setSelectedVendorListingId] = useState<string | null>(null);
  // Adding keeps the shopper on this page (client testing feedback); once
  // something is added, the secondary button offers the cart instead.
  const [hasAddedToCart, setHasAddedToCart] = useState(false);
  const footerPaddingBottom = Math.max(insets.bottom, Spacing.md);
  const listings = listingsQuery.data?.listings ?? [];
  const selectedListing = listings.find(
    (listing) => listing.vendorListingId === selectedVendorListingId,
  );
  const isCustomer = user?.role === Role.CUSTOMER;
  const attributeRows = useMemo(
    () => buildAttributeRows(selectedProduct?.attributes ?? {}),
    [selectedProduct?.attributes],
  );
  const locationLabel = preference.pincode ?? (preference.latitude ? 'Near you' : 'Set area');

  const handleSelectListing = useCallback((listing: ProductListingRow) => {
    setSelectedVendorListingId(listing.vendorListingId);
  }, []);

  const handleAddToCart = useCallback(() => {
    const blockReason = addToCartBlockReason(isCustomer, selectedListing);
    if (blockReason || !selectedListing) {
      showError(blockReason ?? ERROR_MESSAGES.selectSellerToAdd);
      return;
    }
    addCartItem.mutate(
      {
        vendorListingId: selectedListing.vendorListingId,
        quantity: APP_CONSTANTS.defaultCartQuantity,
      },
      {
        onSuccess: () => {
          showSuccess(TOAST_MESSAGES.addedToCart);
          setHasAddedToCart(true);
        },
        onError: (error) => {
          showError(getApiErrorMessage(error, ERROR_MESSAGES.addToCartFailed));
        },
      },
    );
  }, [addCartItem, isCustomer, selectedListing, showError, showSuccess]);

  if (!selectedProduct) {
    return (
      <Screen>
        <View style={styles.empty}>
          <Text variant="h3">Product unavailable</Text>
          <Text variant="body" color={Colors.textMuted} style={styles.emptyCopy}>
            Open a product from search results to review local price and specs.
          </Text>
          <Button title="Back to search" variant="secondary" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <View style={styles.root}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text variant="bodyMedium" color={Colors.primary}>
              ‹ Back
            </Text>
          </Pressable>
          <Pressable onPress={() => navigateToLocationGate()} style={styles.locationChip}>
            <Text variant="caption" color={Colors.text}>
              {hasSearchLocation ? locationLabel : 'Set area'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ProductImage
            image={selectedProduct.primaryImage}
            size="large"
            style={styles.hero}
            placeholderLabel="No image yet"
          />

          <Text variant="h2">{selectedProduct.name}</Text>
          <Text variant="caption" color={Colors.textMuted}>
            {selectedProduct.brand ?? 'Unbranded'} ·{' '}
            {formatCategoryPath(selectedProduct.categoryPath)}
          </Text>

          <Card>
            <Text variant="numeric">{formatInr(selectedProduct.price)}</Text>
            <Text variant="caption" color={Colors.textMuted} style={styles.priceMeta}>
              Best local price · {formatVendorCount(selectedProduct.vendorCount)}
            </Text>
            <Text variant="caption" color={Colors.textMuted} style={styles.priceMeta}>
              Listed in your city
              {selectedProduct.inStock ? '' : ' · stock accuracy coming soon'}
            </Text>
          </Card>

          <OtherSellersList
            listings={listings}
            isLoading={listingsQuery.isLoading}
            isError={listingsQuery.isError}
            hasSearchLocation={hasSearchLocation}
            selectedVendorListingId={selectedVendorListingId}
            onSelectListing={handleSelectListing}
          />

          {attributeRows.length > 0 ? (
            <Card>
              <Text variant="bodyMedium">Specifications</Text>
              {attributeRows.map((row) => (
                <View key={row.key} style={styles.specRow}>
                  <Text variant="caption" color={Colors.textMuted} style={styles.specLabel}>
                    {row.label}
                  </Text>
                  <Text variant="caption" style={styles.specValue}>
                    {row.value}
                  </Text>
                </View>
              ))}
            </Card>
          ) : (
            <Card>
              <Text variant="bodyMedium">Specifications</Text>
              <Text variant="caption" color={Colors.textMuted} style={styles.priceMeta}>
                No extra attributes on this product yet.
              </Text>
            </Card>
          )}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: footerPaddingBottom }]}>
          <Button
            title={resolveAddToCartTitle(isCustomer, selectedListing, addCartItem.isPending)}
            fullWidth
            disabled={!canAddToCart(isCustomer, selectedListing, addCartItem.isPending)}
            onPress={handleAddToCart}
          />
          {hasAddedToCart ? (
            <Button
              title="Go to cart"
              variant="secondary"
              fullWidth
              onPress={() => router.navigate(ROUTES.tabs.cart)}
            />
          ) : (
            <Button
              title="Back to results"
              variant="secondary"
              fullWidth
              onPress={() => router.back()}
            />
          )}
        </View>
      </View>
    </Screen>
  );
}

type AttributeRow = {
  key: string;
  label: string;
  value: string;
};

function buildAttributeRows(attributes: Record<string, string | number | boolean>): AttributeRow[] {
  return Object.entries(attributes)
    .map(([key, value]) => ({
      key,
      label: formatAttributeLabel(key),
      value: String(value),
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

function formatAttributeLabel(key: string): string {
  return key
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatVendorCount(vendorCount: number): string {
  if (vendorCount === 1) {
    return 'available from 1 vendor';
  }
  return `available from ${vendorCount} vendors`;
}

function addToCartBlockReason(
  isCustomer: boolean,
  selectedListing: ProductListingRow | undefined,
): string | null {
  if (!isCustomer || !selectedListing) {
    return ERROR_MESSAGES.selectSellerToAdd;
  }
  if (selectedListing.isPaint) {
    return ERROR_MESSAGES.paintNotOrderable;
  }
  if (!selectedListing.inStock) {
    return ERROR_MESSAGES.sellerOutOfStock;
  }
  return null;
}

function canAddToCart(
  isCustomer: boolean,
  selectedListing: ProductListingRow | undefined,
  isPending: boolean,
): boolean {
  if (!isCustomer || !selectedListing || isPending) {
    return false;
  }
  return !selectedListing.isPaint && selectedListing.inStock;
}

function resolveAddToCartTitle(
  isCustomer: boolean,
  selectedListing: ProductListingRow | undefined,
  isPending: boolean,
): string {
  if (isPending) {
    return 'Adding…';
  }
  if (!isCustomer) {
    return 'Sign in as a customer to add';
  }
  if (!selectedListing) {
    return 'Select a seller';
  }
  if (selectedListing.isPaint) {
    return 'Paint is not orderable';
  }
  if (!selectedListing.inStock) {
    return 'Out of stock';
  }
  return 'Add to cart';
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.canvas,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg + 2,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  locationChip: {
    backgroundColor: Colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg + 2,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  hero: {
    height: 220,
    borderRadius: Radius.md,
  },
  priceMeta: {
    marginTop: Spacing.xs,
  },
  specRow: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  specLabel: {
    flex: 1,
  },
  specValue: {
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    paddingHorizontal: Spacing.lg + 2,
    paddingTop: Spacing.md,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  emptyCopy: {
    textAlign: 'center',
  },
});
