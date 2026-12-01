import { describe, expect, it } from 'vitest';

import { deliverySummary } from './deliverySummary';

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

  it('still reports delivery for an order that is being refunded', () => {
    expect(deliverySummary('refund_required', [{ status: 'shipped' }])).toBe('Shipped');
  });
});
