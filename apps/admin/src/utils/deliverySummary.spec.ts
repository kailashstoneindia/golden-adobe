import { describe, expect, it } from 'vitest';

import { deliverySummary, needsDeliveryAttention } from './deliverySummary';

// Decision 0060: the Orders grid shows where each order's goods are, not only
// whether the order itself is confirmed.
describe('deliverySummary', () => {
  it('is a dash when delivery is not relevant yet or any more', () => {
    expect(deliverySummary('pending_payment', [{ status: 'pending' }])).toBe('—');
    expect(deliverySummary('cancelled', [{ status: 'cancelled' }])).toBe('—');
  });

  it('is a dash when the order has no groups', () => {
    expect(deliverySummary('confirmed', [])).toBe('—');
  });

  it('names the status when every group is at the same one', () => {
    expect(deliverySummary('confirmed', [{ status: 'delivered' }])).toBe('Delivered');
    expect(deliverySummary('confirmed', [{ status: 'shipped' }, { status: 'shipped' }])).toBe(
      'Shipped',
    );
    expect(deliverySummary('confirmed', [{ status: 'ready_for_pickup' }])).toBe('Ready for pickup');
  });

  it('counts each status, in the order a delivery moves, when groups differ', () => {
    expect(
      deliverySummary('confirmed', [
        { status: 'delivered' },
        { status: 'confirmed' },
        { status: 'delivered' },
        { status: 'shipped' },
      ]),
    ).toBe('1 Confirmed, 1 Shipped, 2 Delivered');
  });

  it.each(['refund_required', 'refund_pending', 'refunded'] as const)(
    'says an unfinished delivery is stopped when the order is %s',
    (status) => {
      expect(deliverySummary(status, [{ status: 'shipped' }])).toBe('Shipped (stopped)');
      expect(deliverySummary(status, [{ status: 'delivered' }, { status: 'shipped' }])).toBe(
        '1 Shipped, 1 Delivered (stopped)',
      );
    },
  );

  it('leaves a finished delivery as it is when the order is refunded', () => {
    expect(deliverySummary('refunded', [{ status: 'delivered' }])).toBe('Delivered');
    expect(deliverySummary('refunded', [{ status: 'cancelled' }])).toBe('Cancelled');
  });
});

describe('needsDeliveryAttention', () => {
  it('flags a failed delivery only while ops can still re-attempt it', () => {
    const failed = [{ status: 'delivered' as const }, { status: 'delivery_failed' as const }];
    expect(needsDeliveryAttention('confirmed', failed)).toBe(true);
    expect(needsDeliveryAttention('confirmed', [{ status: 'delivered' }])).toBe(false);
    expect(needsDeliveryAttention('refund_pending', failed)).toBe(false);
    expect(needsDeliveryAttention('refunded', failed)).toBe(false);
    expect(needsDeliveryAttention('cancelled', failed)).toBe(false);
  });
});
