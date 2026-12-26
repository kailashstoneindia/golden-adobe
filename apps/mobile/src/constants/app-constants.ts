export const APP_CONSTANTS = {
  otpLength: 6,
  otpResendCooldownSeconds: 30,
  searchDefaultPageSize: 20,
  vendorListingsDefaultPageSize: 25,
  indianPincodeLength: 6,
  defaultCartQuantity: 1,
  cartStaleTimeMs: 15_000,
  ordersStaleTimeMs: 15_000,
  // At or below this many units, customers see "Low in stock" instead of "Available".
  lowStockThreshold: 5,
  // No push yet (decision 0060): the driver's job list and the customer's
  // tracking screen poll while open.
  driverJobsPollMs: 60_000,
  orderTrackingPollMs: 30_000,
  // Keeps proof photos well under the 10 MB upload limit.
  deliveryPhotoQuality: 0.5,
  addressesStaleTimeMs: 60_000,
  vendorProfileStaleTimeMs: 60_000,
  artisanProfileStaleTimeMs: 60_000,
  hireRequestsStaleTimeMs: 15_000,
  orderPaymentPollIntervalMs: 2_000,
  orderPaymentPollMaxAttempts: 30,
  checkoutMerchantName: 'Nirmaan Center',
  // The Checkout sheet closes this long before the order's payment hold runs
  // out, and is not opened at all with less than the minimum left (decision 0054).
  paymentSheetCloseBufferSeconds: 60,
  paymentSheetMinSeconds: 60,
  unsetTaxAmount: 0,
  unsetDiscountAmount: 0,
} as const;
