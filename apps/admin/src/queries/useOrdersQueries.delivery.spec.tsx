import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { server } from '@/test/server';

import { deliveryKeys, useDeliveryQueueQuery } from './useDeliveryQueries';
import {
  useCancelAdminOrderMutation,
  useOverrideVendorGroupStatusMutation,
  useRefundOrderMutation,
} from './useOrdersQueries';

const ID = 'o1111111-1111-4111-8111-111111111111';

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, invalidate, wrapper };
}

const invalidatedKeys = (invalidate: ReturnType<typeof setup>['invalidate']) =>
  invalidate.mock.calls.map((call) => (call[0] as { queryKey: unknown[] }).queryKey);

// A refund, a cancel or a status override changes which groups are ready for a
// driver (a refunded order leaves the queue, an override can put one into it),
// so the delivery screens must refresh with the order screens.
describe('order changes refresh the delivery screens (decision 0060)', () => {
  it('a status override refreshes the delivery queue and board', async () => {
    server.use(
      http.patch('/api/admin/orders/vendor-group/:groupId/override-status', () =>
        HttpResponse.json({ success: true, data: {} }),
      ),
    );
    const { invalidate, wrapper } = setup();
    const { result } = renderHook(() => useOverrideVendorGroupStatusMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({
        groupId: ID,
        body: { status: 'ready_for_pickup', reason: 'retest' },
      });
    });
    expect(invalidatedKeys(invalidate)).toContainEqual([...deliveryKeys.all]);
  });

  it('a cancel refreshes the delivery queue and board', async () => {
    server.use(
      http.patch('/api/admin/orders/:id/cancel', () =>
        HttpResponse.json({ success: true, data: {} }),
      ),
    );
    const { invalidate, wrapper } = setup();
    const { result } = renderHook(() => useCancelAdminOrderMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync(ID);
    });
    expect(invalidatedKeys(invalidate)).toContainEqual([...deliveryKeys.all]);
  });

  it('a refund refreshes the delivery queue and board', async () => {
    server.use(
      http.post('/api/admin/orders/:id/refund', () =>
        HttpResponse.json({ success: true, data: {} }),
      ),
    );
    const { invalidate, wrapper } = setup();
    const { result } = renderHook(() => useRefundOrderMutation(), { wrapper });
    await act(async () => {
      await result.current
        .mutateAsync({ orderId: ID, body: { reason: 'test', amountPaise: 100 } })
        .catch(() => undefined);
    });
    expect(invalidatedKeys(invalidate)).toContainEqual([...deliveryKeys.all]);
  });
});

describe('the Ready to deliver queue is always current when opened', () => {
  it('asks the server again each time the page is opened, even inside the cache window', async () => {
    let requests = 0;
    server.use(
      http.get('/api/admin/delivery/queue', () => {
        requests += 1;
        return HttpResponse.json({
          success: true,
          data: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
        });
      }),
    );
    const { wrapper } = setup();

    const first = renderHook(() => useDeliveryQueueQuery({ page: 1, pageSize: 20 }), { wrapper });
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    const second = renderHook(() => useDeliveryQueueQuery({ page: 1, pageSize: 20 }), { wrapper });
    await waitFor(() => expect(requests).toBe(2));
    second.unmount();
  });
});
