import { ORDER_VENDOR_GROUP_STATUSES } from '@golden-abode/types';
import type { OrderStatus, OrderVendorGroupStatus } from '@golden-abode/types';

import { VENDOR_GROUP_STATUS_LABELS } from '@/constants/order.constants';

// The order a vendor group moves through, used to list mixed statuses in a
// stable, readable sequence.
const LIFECYCLE: OrderVendorGroupStatus[] = [
  ORDER_VENDOR_GROUP_STATUSES.PENDING,
  ORDER_VENDOR_GROUP_STATUSES.CONFIRMED,
  ORDER_VENDOR_GROUP_STATUSES.READY_FOR_PICKUP,
  ORDER_VENDOR_GROUP_STATUSES.SHIPPED,
  ORDER_VENDOR_GROUP_STATUSES.DELIVERY_FAILED,
  ORDER_VENDOR_GROUP_STATUSES.DELIVERED,
  ORDER_VENDOR_GROUP_STATUSES.CANCELLED,
];

const NOT_APPLICABLE = '—';

// One line for the Orders grid: where the goods of this order are. An order
// that was never paid for or has been cancelled has no delivery to report.
export function deliverySummary(
  orderStatus: OrderStatus,
  groups: { status: OrderVendorGroupStatus }[],
): string {
  if (orderStatus === 'pending_payment' || orderStatus === 'cancelled') return NOT_APPLICABLE;
  if (groups.length === 0) return NOT_APPLICABLE;

  const counts = new Map<OrderVendorGroupStatus, number>();
  for (const { status } of groups) counts.set(status, (counts.get(status) ?? 0) + 1);

  if (counts.size === 1) {
    return VENDOR_GROUP_STATUS_LABELS[groups[0].status];
  }
  return LIFECYCLE.filter((status) => counts.has(status))
    .map((status) => `${counts.get(status)} ${VENDOR_GROUP_STATUS_LABELS[status]}`)
    .join(', ');
}

// True when any group's delivery failed: the grid shows that in red.
export function hasFailedDelivery(groups: { status: OrderVendorGroupStatus }[]): boolean {
  return groups.some((group) => group.status === ORDER_VENDOR_GROUP_STATUSES.DELIVERY_FAILED);
}
