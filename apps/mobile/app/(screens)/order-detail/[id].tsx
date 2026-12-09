import type { OrderDto, OrderVendorGroupStatus } from '@golden-abode/types';
import { ORDER_STATUSES, Role } from '@golden-abode/types';
import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { VendorHandoverCard } from '../../../src/components/delivery';
import { DemoScreen } from '../../../src/components/demo/DemoScreen';
import { OrderVendorSection, VendorStatusActions } from '../../../src/components/orders';
import { Button, EmptyStateCard, Text } from '../../../src/components/ui';
import {
  EMPTY_STATE_MESSAGES,
  ERROR_MESSAGES,
  ORDER_STATUS_LABELS,
  TOAST_MESSAGES,
} from '../../../src/constants';
import { useAuth } from '../../../src/hooks/auth';
import {
  useArtisanOrderQuery,
  useCancelOrderMutation,
  useOrderQuery,
  useUpdateVendorOrderGroupStatusMutation,
  useVendorOrderGroupQuery,
} from '../../../src/hooks/orders';
import { usePlaceOrder } from '../../../src/hooks/payments';
import { useToast } from '../../../src/hooks/useToast';
import { Colors } from '../../../src/theme';
import type {
  ArtisanOrderDetailProps,
  CustomerOrderDetailProps,
  VendorOrderDetailProps,
} from '../../../src/types';
import { formatInr, formatOrderTitle, getApiErrorMessage } from '../../../src/utils';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const isVendor = user?.role === Role.VENDOR;

  if (!id) {
    return (
      <DemoScreen title="Order details" showBack>
        <EmptyStateCard
          title="Order not available"
          message={EMPTY_STATE_MESSAGES.orderDetailUnavailable}
        />
      </DemoScreen>
    );
  }

  if (isVendor) {
    return <VendorOrderDetail groupId={id} />;
  }

  if (user?.role === Role.ARTISAN) {
    return <ArtisanOrderDetail orderId={id} />;
  }

  return <CustomerOrderDetail orderId={id} />;
}

function notifyCancelResult(
  status: OrderDto['status'],
  showSuccess: (message: string) => void,
  showWarning: (message: string) => void,
): void {
  if (status === ORDER_STATUSES.CONFIRMED) {
    showWarning(TOAST_MESSAGES.orderCancelPaymentWentThrough);
    return;
  }
  if (status === ORDER_STATUSES.REFUND_REQUIRED || status === ORDER_STATUSES.REFUND_PENDING) {
    showWarning(TOAST_MESSAGES.paymentArrivedAfterExpiry);
    return;
  }
  showSuccess(TOAST_MESSAGES.orderCancelled);
}

function CustomerOrderDetail({ orderId }: CustomerOrderDetailProps) {
  const orderQuery = useOrderQuery(orderId, { trackDelivery: true });
  const refresh = () => orderQuery.refetch();
  const cancelOrder = useCancelOrderMutation();
  const { payExistingOrder } = usePlaceOrder();
  const { showSuccess, showError, showWarning } = useToast();
  const order = orderQuery.data;
  const canCancel = order?.status === ORDER_STATUSES.PENDING_PAYMENT;
  const canPay = canCancel && Boolean(order?.razorpayOrderId);

  const handleCancel = useCallback(() => {
    cancelOrder.mutate(orderId, {
      // The server answers 200 even when Razorpay had already captured the
      // payment (decision 0054), so say what actually happened.
      onSuccess: (cancelled) => notifyCancelResult(cancelled.status, showSuccess, showWarning),
      onError: (error) => showError(getApiErrorMessage(error, ERROR_MESSAGES.orderCancelFailed)),
    });
  }, [cancelOrder, orderId, showError, showSuccess, showWarning]);

  const handlePay = useCallback(() => {
    if (order) {
      void payExistingOrder(order);
    }
  }, [order, payExistingOrder]);

  if (orderQuery.isLoading) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <Text variant="body" color={Colors.textMuted}>
          Loading order…
        </Text>
      </DemoScreen>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <EmptyStateCard title="Order not available" message={ERROR_MESSAGES.orderDetailFailed} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen
      onRefresh={refresh}
      title={formatOrderTitle(order)}
      subtitle="Order details"
      showBack
    >
      <Text variant="bodyMedium">{ORDER_STATUS_LABELS[order.status]}</Text>
      <Text variant="caption" color={Colors.textMuted}>
        Total {formatInr(order.grandTotal)}
      </Text>
      {order.deliveryAddress ? (
        <Text variant="caption" color={Colors.textMuted}>
          {order.deliveryAddress.label}: {order.deliveryAddress.addressLine1},{' '}
          {order.deliveryAddress.city} {order.deliveryAddress.pincode}
        </Text>
      ) : null}
      {order.vendorGroups.map((group) => (
        <OrderVendorSection key={group.id} group={group} audience="customer" />
      ))}
      {canPay ? <Button title="Pay now" onPress={handlePay} /> : null}
      {canCancel ? (
        <Button title="Cancel order" variant="secondary" onPress={handleCancel} />
      ) : null}
      {order.status === ORDER_STATUSES.CONFIRMED ? (
        <Text variant="caption" color={Colors.textMuted}>
          Need to change this order? Contact support — confirmed orders cannot be cancelled here.
        </Text>
      ) : null}
    </DemoScreen>
  );
}

// Read-only: an artisan sees materials ordered for their job and where they
// are delivered, without payment actions or the customer's identifiers.
function ArtisanOrderDetail({ orderId }: ArtisanOrderDetailProps) {
  const orderQuery = useArtisanOrderQuery(orderId);
  const refresh = () => orderQuery.refetch();
  const order = orderQuery.data;

  if (orderQuery.isLoading) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <Text variant="body" color={Colors.textMuted}>
          Loading order…
        </Text>
      </DemoScreen>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <EmptyStateCard title="Order not available" message={ERROR_MESSAGES.orderDetailFailed} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen
      onRefresh={refresh}
      title={formatOrderTitle(order)}
      subtitle="Materials ordered for your job"
      showBack
    >
      <Text variant="bodyMedium">{ORDER_STATUS_LABELS[order.status]}</Text>
      <Text variant="caption" color={Colors.textMuted}>
        Total {formatInr(order.grandTotal)}
      </Text>
      {order.deliveryAddress ? (
        <Text variant="caption" color={Colors.textMuted}>
          Deliver to {order.deliveryAddress.addressLine1}
          {order.deliveryAddress.addressLine2
            ? `, ${order.deliveryAddress.addressLine2}`
            : ''}, {order.deliveryAddress.city} {order.deliveryAddress.pincode}
        </Text>
      ) : null}
      {order.vendorGroups.map((group) => (
        <OrderVendorSection key={group.id} group={group} />
      ))}
    </DemoScreen>
  );
}

function VendorOrderDetail({ groupId }: VendorOrderDetailProps) {
  const groupQuery = useVendorOrderGroupQuery(groupId);
  const refresh = () => groupQuery.refetch();
  const updateStatus = useUpdateVendorOrderGroupStatusMutation();
  const { showSuccess, showError } = useToast();
  const group = groupQuery.data;

  const handleSelectStatus = useCallback(
    (nextGroupId: string, status: OrderVendorGroupStatus) => {
      updateStatus.mutate(
        { groupId: nextGroupId, status },
        {
          onSuccess: () =>
            showSuccess(
              status === 'ready_for_pickup'
                ? TOAST_MESSAGES.vendorPackedReady
                : TOAST_MESSAGES.vendorGroupStatusUpdated,
            ),
          onError: (error) =>
            showError(getApiErrorMessage(error, ERROR_MESSAGES.vendorGroupStatusFailed)),
        },
      );
    },
    [showError, showSuccess, updateStatus],
  );

  if (groupQuery.isLoading) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <Text variant="body" color={Colors.textMuted}>
          Loading order…
        </Text>
      </DemoScreen>
    );
  }

  if (groupQuery.isError || !group) {
    return (
      <DemoScreen onRefresh={refresh} title="Order details" showBack>
        <EmptyStateCard title="Order not available" message={ERROR_MESSAGES.orderDetailFailed} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen
      onRefresh={refresh}
      title={formatOrderTitle({ id: group.orderId, orderNumber: group.orderNumber })}
      subtitle="Order details"
      showBack
    >
      <OrderVendorSection group={group} />
      <VendorStatusActions
        group={group}
        isUpdating={updateStatus.isPending}
        onSelectStatus={handleSelectStatus}
      />
      {group.status === 'ready_for_pickup' ? <VendorHandoverCard groupId={group.id} /> : null}
    </DemoScreen>
  );
}
