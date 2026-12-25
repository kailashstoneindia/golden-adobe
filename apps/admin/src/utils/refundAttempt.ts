import type { AdminRefundRequest } from '@golden-abode/types';

// A refund the admin sent whose result is not known yet (decision 0054). Kept
// in sessionStorage, not in a component: a lost response is often followed by
// the popup closing, the page failing to load or a refresh, and sending again
// without the same id would refund twice.
export type RefundAttempt = AdminRefundRequest & { requestId: string };

const storageKey = (orderId: string): string => `refund-attempt:${orderId}`;

export function loadRefundAttempt(orderId: string): RefundAttempt | null {
  try {
    const attempt = JSON.parse(
      sessionStorage.getItem(storageKey(orderId)) ?? 'null',
    ) as RefundAttempt | null;
    return attempt?.requestId ? attempt : null;
  } catch {
    return null;
  }
}

export function saveRefundAttempt(orderId: string, attempt: RefundAttempt): void {
  sessionStorage.setItem(storageKey(orderId), JSON.stringify(attempt));
}

export function clearRefundAttempt(orderId: string): void {
  sessionStorage.removeItem(storageKey(orderId));
}
