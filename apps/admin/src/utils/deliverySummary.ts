import { ORDER_STATUSES, ORDER_VENDOR_GROUP_STATUSES } from '@golden-abode/types';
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

// The backend stops deliveries under these orders (LOCKED_PARENT_ORDER_STATUSES).
// Cancelled is locked there too, but it already shows a dash.
const STOPPED_ORDER_STATUSES: readonly OrderStatus[] = [
  ORDER_STATUSES.REFUND_REQUIRED,
  ORDER_STATUSES.REFUND_PENDING,
  ORDER_STATUSES.REFUNDED,
];

// Nothing is left to stop once a group is in one of these.
const FINISHED_GROUP_STATUSES: readonly OrderVendorGroupStatus[] = [
  ORDER_VENDOR_GROUP_STATUSES.DELIVERED,
  ORDER_VENDOR_GROUP_STATUSES.CANCELLED,
];

// One line for the Orders grid: where the goods of this order are. An order
// that was never paid for or has been cancelled has no delivery to report. A
// refunded one keeps its last status, because the goods may be on a truck, but
// says the delivery is stopped so it does not read as active.
export function deliverySummary(
  orderStatus: OrderStatus,
  groups: { status: OrderVendorGroupStatus }[],
): string {
  if (orderStatus === 'pending_payment' || orderStatus === 'cancelled') return NOT_APPLICABLE;
  if (groups.length === 0) return NOT_APPLICABLE;

  const counts = new Map<OrderVendorGroupStatus, number>();
  for (const { status } of groups) counts.set(status, (counts.get(status) ?? 0) + 1);

  const isStopped =
    STOPPED_ORDER_STATUSES.includes(orderStatus) &&
    groups.some(({ status }) => !FINISHED_GROUP_STATUSES.includes(status));
  const suffix = isStopped ? ' (stopped)' : '';

  if (counts.size === 1) {
    return `${VENDOR_GROUP_STATUS_LABELS[groups[0].status]}${suffix}`;
  }
  const summary = LIFECYCLE.filter((status) => counts.has(status))
    .map((status) => `${counts.get(status)} ${VENDOR_GROUP_STATUS_LABELS[status]}`)
    .join(', ');
  return `${summary}${suffix}`;
}

// True when a failed delivery still needs ops: the grid shows that in red. Under
// a refunded or cancelled order it cannot be re-attempted, so it is not flagged.
export function needsDeliveryAttention(
  orderStatus: OrderStatus,
  groups: { status: OrderVendorGroupStatus }[],
): boolean {
  return (
    orderStatus === ORDER_STATUSES.CONFIRMED &&
    groups.some((group) => group.status === ORDER_VENDOR_GROUP_STATUSES.DELIVERY_FAILED)
  );
}
