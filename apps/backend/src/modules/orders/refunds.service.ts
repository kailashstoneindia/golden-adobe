import { randomUUID } from 'crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Sequelize } from 'sequelize-typescript';
import { Op, QueryTypes, Transaction } from 'sequelize';
import type { AdminRefundRowDto, RefundDto } from '@golden-abode/types';
import { Order, OrderStatus } from './models/order.model';
import { Refund, RefundRail, RefundStatus } from './models/refund.model';
import { toRefundDto } from './order-display.mapper';
import { toIsoDate } from '../../common/utils/display-number.util';
import { projectOrderStatus, REFUNDABLE_ORDER_STATUSES } from './refund-status';
import { NOTIFICATION_SERVICE, NotificationService } from '../notifications/notification.interface';
import {
  PAYMENT_PROVIDER,
  PaymentProviderService,
  ProviderErrorKind,
  ProviderRefund,
  ProviderRequestError,
} from '../payments/payment-provider.interface';
import { toPaise } from '../payments/money';

// Decision 0054 rule 5: a refund is retried at most this many times, waiting
// this long before each attempt, always with the stored key and body.
export const REFUND_SUBMIT_RETRY_DELAYS_MS = [0, 1000, 2000];

const RETRYABLE_KINDS: ProviderErrorKind[] = [
  'timeout',
  'network',
  'server',
  'conflict_in_progress',
];

const REFUND_EXCEEDS_MESSAGE = 'refund exceeds the refundable amount';
const GROUP_REFUND_EXCEEDS_MESSAGE = "refund exceeds this vendor group's refundable amount";
const REQUEST_ID_REUSED_MESSAGE =
  'this refund request was already recorded with different details; check the refund history before trying again';
const MUST_REFUND_IN_FULL_MESSAGE = 'this order must be refunded in full';

type LockedOrder = {
  id: string;
  customer_id: string;
  status: OrderStatus;
  grand_total: string;
  captured_paise: string | null;
  razorpay_payment_id: string | null;
};

type Transition = { orderId: string; customerId: string; from: OrderStatus; to: OrderStatus };

// What Razorpay actually took. captured_paise is NULL only for orders captured
// before it was recorded, where the capture check had already proven it equal
// to grand_total.
function capturedPaiseOf(order: LockedOrder): number {
  return order.captured_paise === null ? toPaise(order.grand_total) : Number(order.captured_paise);
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// Decision 0054 rules 5-6. A refund is a row first (written under a lock on the
// order so the refundable amount cannot be over-committed), then a Razorpay
// call made with no transaction open, then a status that follows what
// Razorpay reports.
@Injectable()
export class RefundsService {
  private readonly logger = new Logger(RefundsService.name);

  constructor(
    @InjectModel(Order) private readonly orderModel: typeof Order,
    @InjectModel(Refund) private readonly refundModel: typeof Refund,
    private readonly sequelize: Sequelize,
    @Inject(PAYMENT_PROVIDER) private readonly paymentProvider: PaymentProviderService,
    @Inject(NOTIFICATION_SERVICE) private readonly notifications: NotificationService,
    private readonly configService: ConfigService,
  ) {}

  async requestRefund(input: {
    orderId: string;
    adminUserId: string;
    reason: string;
    amountPaise?: number;
    vendorGroupId?: string;
    requestId?: string;
  }): Promise<RefundDto> {
    // Step A: record the refund and project the order status, in one
    // transaction holding the order's row lock. Committed before Razorpay is
    // called.
    const { refund, transition } = await this.sequelize.transaction(async (t) => {
      const order = await this.lockOrder(input.orderId, t);
      if (!order) {
        throw new NotFoundException('order not found');
      }
      // Read under the order's lock, so two sends of one request cannot both
      // miss it. Checked before the amount: a resend of a full refund would
      // otherwise be told there is nothing left to refund.
      const recorded = await this.findByRequestId(input, t);
      if (recorded) {
        return { refund: recorded, transition: null };
      }
      if (!REFUNDABLE_ORDER_STATUSES.includes(order.status) || !order.razorpay_payment_id) {
        throw new BadRequestException('order has no captured payment to refund');
      }

      const capturedPaise = capturedPaiseOf(order);
      const [totals] = await this.sequelize.query<{ taken: string; total: string }>(
        `SELECT COALESCE(SUM(amount_paise) FILTER (WHERE status <> :failed), 0) AS taken,
                COUNT(*) AS total
         FROM refunds WHERE order_id = :orderId`,
        {
          replacements: { orderId: order.id, failed: RefundStatus.FAILED },
          type: QueryTypes.SELECT,
          transaction: t,
        },
      );
      const remainingPaise = capturedPaise - Number(totals.taken);
      const amountPaise = input.amountPaise ?? remainingPaise;
      if (amountPaise <= 0 || amountPaise > remainingPaise) {
        throw new BadRequestException(REFUND_EXCEEDS_MESSAGE);
      }
      // A refund_required order (a late payment, or one whose full refund
      // failed) has no order to keep partially intact (decision 0054 rule 4),
      // so it is refunded in one go: whatever is still refundable. That is the
      // whole capture unless a partial refund already settled part of it.
      if (order.status === OrderStatus.REFUND_REQUIRED && amountPaise !== remainingPaise) {
        throw new BadRequestException(MUST_REFUND_IN_FULL_MESSAGE);
      }
      if (input.vendorGroupId) {
        const groups = await this.sequelize.query<{ subtotal: string; fee: string }>(
          `SELECT subtotal, loading_unloading_fee AS fee
           FROM order_vendor_group WHERE id = :groupId AND order_id = :orderId`,
          {
            replacements: { groupId: input.vendorGroupId, orderId: order.id },
            type: QueryTypes.SELECT,
            transaction: t,
          },
        );
        if (groups.length === 0) {
          throw new BadRequestException('vendor group does not belong to this order');
        }
        // Decision 0054 rule 5: a group's refunds cannot exceed what that
        // group was paid, even if the order as a whole has more left. Read
        // under the order's row lock, like the order-level total above.
        const [groupTaken] = await this.sequelize.query<{ taken: string }>(
          `SELECT COALESCE(SUM(amount_paise), 0) AS taken
           FROM refunds WHERE order_vendor_group_id = :groupId AND status <> :failed`,
          {
            replacements: { groupId: input.vendorGroupId, failed: RefundStatus.FAILED },
            type: QueryTypes.SELECT,
            transaction: t,
          },
        );
        const groupShare = toPaise(groups[0].subtotal) + toPaise(groups[0].fee);
        if (amountPaise > groupShare - Number(groupTaken.taken)) {
          throw new BadRequestException(GROUP_REFUND_EXCEEDS_MESSAGE);
        }
      }

      // Generated once and stored; every retry and the sync job reuse them
      // (decision 0054 rule 5).
      const created = await this.refundModel.create(
        {
          orderId: order.id,
          orderVendorGroupId: input.vendorGroupId ?? null,
          rail: RefundRail.RAZORPAY,
          razorpayPaymentId: order.razorpay_payment_id,
          amountPaise,
          idempotencyKey: randomUUID().replace(/-/g, ''),
          receipt: `rf_${order.id.replace(/-/g, '')}_${Number(totals.total) + 1}`,
          status: RefundStatus.REQUESTED,
          reason: input.reason,
          createdBy: input.adminUserId,
          clientRequestId: input.requestId ?? null,
        },
        { transaction: t },
      );
      const projected = await this.project(order, t);
      return { refund: created, transition: projected };
    });
    if (!transition) {
      // Already recorded: its first request or the sync job is settling it.
      return toRefundDto(refund);
    }
    await this.notifyIfRefunded(transition);

    // Step B: Razorpay, with no transaction held. One attempt only: the retries
    // run in the sync job, so the admin is not held for a minute (decision 0054
    // rule 5).
    await this.submit(refund, 1);

    const latest = await this.refundModel.findByPk(refund.id);
    return toRefundDto(latest ?? refund);
  }

  private async findByRequestId(
    input: { orderId: string; requestId?: string; amountPaise?: number; vendorGroupId?: string },
    t: Transaction,
  ): Promise<Refund | null> {
    if (!input.requestId) {
      return null;
    }
    const recorded = await this.refundModel.findOne({
      where: { clientRequestId: input.requestId },
      transaction: t,
    });
    if (!recorded) {
      return null;
    }
    const sameRefund =
      recorded.orderId === input.orderId &&
      recorded.orderVendorGroupId === (input.vendorGroupId ?? null) &&
      (input.amountPaise === undefined || recorded.amountPaise === input.amountPaise);
    if (!sameRefund) {
      throw new ConflictException(REQUEST_ID_REUSED_MESSAGE);
    }
    return recorded;
  }

  async listForOrder(orderId: string): Promise<AdminRefundRowDto[]> {
    const order = await this.orderModel.findByPk(orderId, { attributes: ['id'] });
    if (!order) {
      throw new NotFoundException('order not found');
    }
    const refunds = await this.refundModel.findAll({
      where: { orderId },
      order: [['createdAt', 'ASC']],
    });
    // Admin only (decision 0058 Task 4d): name the admin behind each refund.
    const creatorIds = [...new Set(refunds.map((refund) => refund.createdBy))];
    const creators = creatorIds.length
      ? await this.sequelize.query<{ id: string; name: string }>(
          'SELECT id, name FROM users WHERE id IN (:creatorIds)',
          { replacements: { creatorIds }, type: QueryTypes.SELECT },
        )
      : [];
    const nameById = new Map(creators.map((creator) => [creator.id, creator.name]));
    return refunds.map((refund) => ({
      ...toRefundDto(refund),
      createdByName: nameById.get(refund.createdBy) ?? null,
      payoutReference: refund.payoutReference ?? null,
      razorpayPaymentId: refund.razorpayPaymentId ?? null,
      requestId: refund.clientRequestId ?? null,
      updatedAt: toIsoDate(refund.updatedAt),
    }));
  }

  // Decision 0054 rule 6. Same worker-mode gate as the stale-reservation sweep.
  // Age is measured on updated_at: the time since the row last changed.
  @Cron(CronExpression.EVERY_5_MINUTES)
  async syncRefunds(): Promise<void> {
    if (this.configService.get<string>('search.workerMode', 'all') === 'api') {
      return;
    }

    const open = await this.refundModel.findAll({
      where: {
        rail: RefundRail.RAZORPAY,
        status: [RefundStatus.REQUESTED, RefundStatus.SUBMITTED],
        updatedAt: { [Op.lt]: this.sequelize.literal(`now() - interval '5 minutes'`) },
      },
      order: [['createdAt', 'ASC']],
    });

    for (const refund of open) {
      try {
        if (refund.status === RefundStatus.REQUESTED) {
          // The earlier attempt may have reached Razorpay with its response
          // lost; adopt that refund rather than sending again.
          const existing = await this.findByReceipt(refund);
          if (existing) {
            await this.recordProviderRefund(refund, existing);
          } else {
            await this.submit(refund, REFUND_SUBMIT_RETRY_DELAYS_MS.length);
          }
        } else {
          await this.syncSubmitted(refund);
        }
      } catch (err) {
        // One refund's failure must not stop the rest of the sync.
        this.logger.error(
          `refund ${refund.id}: sync failed: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  }

  // Sends a requested refund to Razorpay with its stored key. A refund
  // Razorpay turns down is failed and surfaced as a 400, but only after
  // checking it did not create the refund on an earlier attempt (rule 6). If
  // that check cannot be made the row stays requested and nothing is thrown.
  private async submit(refund: Refund, attempts: number): Promise<void> {
    let lastError: unknown;
    for (const delayMs of REFUND_SUBMIT_RETRY_DELAYS_MS.slice(0, attempts)) {
      if (delayMs > 0) {
        await sleep(delayMs);
      }
      let result: ProviderRefund;
      try {
        result = await this.paymentProvider.createRefund({
          paymentId: refund.razorpayPaymentId!,
          amountPaise: refund.amountPaise,
          receipt: refund.receipt,
          idempotencyKey: refund.idempotencyKey,
          notes: { order_id: refund.orderId, refund_id: refund.id },
        });
      } catch (err) {
        if (err instanceof ProviderRequestError && err.kind === 'client') {
          // An earlier attempt may have created the refund before this error
          // came back (a timeout, then an error with unrecognised wording).
          // Failing the row then would hide a live refund and invite a
          // second one, so only a receipt lookup that finds nothing fails it.
          const lookup = await this.lookUpByReceipt(refund);
          if (lookup.listed && lookup.refund) {
            await this.recordProviderRefund(refund, lookup.refund);
            return;
          }
          if (!lookup.listed) {
            // Neither "refunded" nor "refused" is known. Reporting a failure
            // here makes the admin submit again and refund the customer twice;
            // leave the row for the sync job and let the caller see it pending.
            this.logger.error(
              `refund ${refund.id} (order ${refund.orderId}): Razorpay rejected the refund (${err.message}) and the receipt lookup failed; left requested for the sync job`,
            );
            return;
          }
          await this.markFailed(refund);
          throw new BadRequestException(err.message);
        }
        lastError = err;
        if (err instanceof ProviderRequestError && RETRYABLE_KINDS.includes(err.kind)) {
          continue;
        }
        break;
      }
      await this.recordProviderRefund(refund, result);
      return;
    }

    // Attempts are spent. The last response may have been lost after Razorpay
    // created the refund, so look for one carrying our receipt before leaving
    // the row for the sync job.
    const adopted = await this.findByReceipt(refund);
    if (adopted) {
      await this.recordProviderRefund(refund, adopted);
      return;
    }
    this.logger.error(
      `refund ${refund.id} (order ${refund.orderId}): Razorpay did not accept the refund (${
        lastError instanceof Error ? lastError.message : String(lastError)
      }); left requested for the sync job`,
    );
  }

  private async findByReceipt(refund: Refund): Promise<ProviderRefund | undefined> {
    return (await this.lookUpByReceipt(refund)).refund;
  }

  // listed is false when Razorpay could not be asked, which is not the same
  // as "no refund exists".
  private async lookUpByReceipt(
    refund: Refund,
  ): Promise<{ listed: boolean; refund?: ProviderRefund }> {
    try {
      const existing = await this.paymentProvider.fetchRefunds(refund.razorpayPaymentId!);
      return { listed: true, refund: existing.find((r) => r.receipt === refund.receipt) };
    } catch (err) {
      this.logger.warn(
        `refund ${refund.id}: could not list Razorpay refunds: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return { listed: false };
    }
  }

  private async syncSubmitted(refund: Refund): Promise<void> {
    if (!refund.razorpayRefundId) {
      return;
    }
    const current = await this.paymentProvider.fetchRefund(
      refund.razorpayPaymentId!,
      refund.razorpayRefundId,
    );
    if (current.status === 'processed' || current.status === 'failed') {
      await this.transitionRefund(refund, RefundStatus.SUBMITTED, current.status as RefundStatus);
    }
  }

  private async recordProviderRefund(refund: Refund, result: ProviderRefund): Promise<void> {
    const next =
      result.status === 'processed'
        ? RefundStatus.PROCESSED
        : result.status === 'failed'
          ? RefundStatus.FAILED
          : RefundStatus.SUBMITTED;
    await this.transitionRefund(refund, RefundStatus.REQUESTED, next, result.id);
  }

  private async markFailed(refund: Refund): Promise<void> {
    await this.transitionRefund(refund, RefundStatus.REQUESTED, RefundStatus.FAILED);
  }

  // The refund's status change and the order projection it implies commit
  // together under the order's row lock (decision 0054 rule 6). In two
  // transactions, a failure in between would leave a processed or failed
  // refund that the sync job never selects again, and an order that never
  // follows it. The refund UPDATE is guarded on its current status, so a concurrent
  // submit or sync that got here first makes this a no-op. updated_at is set
  // by hand because the sync job reads it as "time since last change".
  private async transitionRefund(
    refund: Refund,
    from: RefundStatus,
    to: RefundStatus,
    providerRefundId?: string,
  ): Promise<void> {
    const transition = await this.sequelize.transaction(async (t) => {
      const order = await this.lockOrder(refund.orderId, t);
      const [, updated] = await this.sequelize.query(
        `UPDATE refunds SET status = :to, updated_at = now(),
                razorpay_refund_id = COALESCE(:providerRefundId, razorpay_refund_id)
         WHERE id = :id AND status = :from`,
        {
          replacements: { id: refund.id, from, to, providerRefundId: providerRefundId ?? null },
          type: QueryTypes.UPDATE,
          transaction: t,
        },
      );
      return order && updated > 0 ? this.project(order, t) : null;
    });
    if (transition) {
      await this.notifyIfRefunded(transition);
    }
  }

  private lockOrder(orderId: string, t: Transaction): Promise<LockedOrder | undefined> {
    return this.sequelize
      .query<LockedOrder>(
        `SELECT id, customer_id, status, grand_total, captured_paise, razorpay_payment_id
         FROM orders WHERE id = :orderId FOR UPDATE`,
        { replacements: { orderId }, type: QueryTypes.SELECT, transaction: t },
      )
      .then((rows) => rows[0]);
  }

  // Must run in the transaction that holds the order's row lock.
  private async project(order: LockedOrder, t: Transaction): Promise<Transition> {
    const [sums] = await this.sequelize.query<{ processed: string; open: string }>(
      `SELECT COALESCE(SUM(amount_paise) FILTER (WHERE status = :processed), 0) AS processed,
              COALESCE(SUM(amount_paise) FILTER (WHERE status IN (:requested, :submitted)), 0) AS open
       FROM refunds WHERE order_id = :orderId`,
      {
        replacements: {
          orderId: order.id,
          processed: RefundStatus.PROCESSED,
          requested: RefundStatus.REQUESTED,
          submitted: RefundStatus.SUBMITTED,
        },
        type: QueryTypes.SELECT,
        transaction: t,
      },
    );
    const next = projectOrderStatus(
      order.status,
      capturedPaiseOf(order),
      Number(sums.processed),
      Number(sums.open),
    );
    if (next === order.status) {
      return { orderId: order.id, customerId: order.customer_id, from: next, to: next };
    }
    const [, updated] = await this.sequelize.query(
      `UPDATE orders SET status = :next, updated_at = now() WHERE id = :orderId AND status = :current`,
      {
        replacements: { orderId: order.id, next, current: order.status },
        type: QueryTypes.UPDATE,
        transaction: t,
      },
    );
    const to = updated > 0 ? next : order.status;
    return { orderId: order.id, customerId: order.customer_id, from: order.status, to };
  }

  // After commit, never inside the transaction: a failing notification must
  // not undo a refund status (decision 0054 rule 7).
  private async notifyIfRefunded(transition: Transition): Promise<void> {
    if (transition.to !== OrderStatus.REFUNDED || transition.from === OrderStatus.REFUNDED) {
      return;
    }
    try {
      await this.notifications.sendOrderStatusChanged(
        transition.customerId,
        transition.orderId,
        OrderStatus.REFUNDED,
      );
    } catch (err) {
      this.logger.error(
        `order ${transition.orderId}: refunded notification failed: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }
}
