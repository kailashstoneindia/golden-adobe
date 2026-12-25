import type {
  AdminRefundRequest,
  AdminOrderDto,
  AdminOrderVendorGroupDto,
  OrderVendorGroupStatus,
  PaymentEventDto,
  AdminRefundRowDto,
} from '@golden-abode/types';

// 'done' and 'pending' both mean the refund row exists, so the form is
// cleared; 'failed' leaves it as typed for a correction. 'unknown' means the
// answer was lost: the form stays as typed and keeps its request id until the
// refund history shows whether that refund was recorded.
export type RefundOutcome = 'done' | 'pending' | 'unknown' | 'failed';

export type RefundNotice = {
  tone: 'pending' | 'error';
  text: string;
};

export type OrderDetailModalProps = {
  order: AdminOrderDto;
  isSubmitting: boolean;
  actionError: string | null;
  refundNotice: RefundNotice | null;
  onClose: () => void;
  onRefund: (orderId: string, body: AdminRefundRequest) => Promise<RefundOutcome>;
  onCancel: (orderId: string) => Promise<void>;
  onOverrideStatus: (options: {
    groupId: string;
    status: OrderVendorGroupStatus;
    reason: string;
  }) => Promise<void>;
};

export type VendorGroupBlockProps = {
  group: AdminOrderVendorGroupDto;
};

export type PaymentEventsListProps = {
  events: PaymentEventDto[];
};

export type RefundFormProps = {
  order: AdminOrderDto;
  refunds: AdminRefundRowDto[];
  historyStatus: 'loading' | 'loaded' | 'failed';
  isHistoryRefreshing: boolean;
  isSubmitting: boolean;
  onRefund: OrderDetailModalProps['onRefund'];
};

export type RefundHistoryProps = {
  refunds: AdminRefundRowDto[];
  // To name the shop a partial refund was for.
  groups: AdminOrderVendorGroupDto[];
};
