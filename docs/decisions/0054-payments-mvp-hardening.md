# 0054 — Payments MVP hardening: no rupee the system can't see

- **Date:** 2026-11-03
- **Status:** Implemented (feat/payments-mvp-hardening — pending merge)
- **Supersedes / Superseded by:** Amends [0041](0041-cart-owner-reservation-and-real-instock.md) rule 3 (the webhook stays a confirmation signal, and Razorpay's fetch API becomes a second one), [0042](0042-cart-and-order-structure.md) (refund behaviour), and [0049](0049-stale-reservation-sweep.md) (the sweep now asks Razorpay before cancelling)

## Context

The Razorpay integration is written and unit-tested, but it has never run against a Razorpay account. Measured against production payment-system practice, it is correct on the happy path, but it **depends on a single path**: one webhook, arriving once, before the 20-minute sweep runs. The research behind this record is in `docs/research/payments/reports/Production payment design gap closure.md`, with the MVP cut in `docs/research/payments/reports/Payment MVP scope.md` (revision 2, after external review). It found these gaps, each of which loses or hides customer money:

| Gap                                                                                                                                                                                                                                                | Where                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A capture that lands on a `cancelled` order is only logged. The money is captured, the order is cancelled, and `adminRefund` refuses anything that isn't `confirmed`                                                                               | [webhooks.controller.ts:71-84](../../apps/backend/src/modules/orders/webhooks.controller.ts#L71-L84), [orders.service.ts:445-447](../../apps/backend/src/modules/orders/orders.service.ts#L445-L447)                                                         |
| Razorpay's default auto-capture window is 3 days, but our stock hold is 20 minutes, so any late authorisation becomes captured money on a dead order                                                                                               | [razorpay-provider.service.ts:66-86](../../apps/backend/src/modules/payments/razorpay-provider.service.ts#L66-L86)                                                                                                                                           |
| The sweep and both cancel paths cancel without asking Razorpay whether a payment exists                                                                                                                                                            | [orders.service.ts:146-177](../../apps/backend/src/modules/orders/orders.service.ts#L146-L177), [:266-289](../../apps/backend/src/modules/orders/orders.service.ts#L266-L289), [:525-612](../../apps/backend/src/modules/orders/orders.service.ts#L525-L612) |
| If Razorpay processed a refund but the HTTP response was lost, the order reverts to `confirmed`. A refund Razorpay accepted is shown as `refunded` even if it later fails. No receipt or idempotency key is sent, and the refund id is thrown away | [orders.service.ts:440-490](../../apps/backend/src/modules/orders/orders.service.ts#L440-L490)                                                                                                                                                               |
| The amount, currency and order id are not checked when a payment is captured                                                                                                                                                                       | [webhooks.controller.ts:68-70](../../apps/backend/src/modules/orders/webhooks.controller.ts#L68-L70)                                                                                                                                                         |
| There is no webhook event-id dedup, no unique index on `razorpay_payment_id`, and no index at all on `razorpay_order_id`, the column the webhook looks orders up by                                                                                | [migration 20261016090001](../../apps/backend/database/migrations/20261016090001-create-payment-events.js)                                                                                                                                                   |
| A notification error after a committed confirmation returns 500                                                                                                                                                                                    | [webhooks.controller.ts:85-93](../../apps/backend/src/modules/orders/webhooks.controller.ts#L85-L93)                                                                                                                                                         |
| The webhook controller and `checkout()` have no tests                                                                                                                                                                                              | `apps/backend/src/modules/orders/__tests__/`                                                                                                                                                                                                                 |

This is an MVP: tens of orders a day and one admin. The full production design has a ledger, inbox and outbox workers, a poller and reconciliation pipelines. That is more than this volume needs, and a person with the Razorpay dashboard can do those jobs.

## Options considered

### Option A — Build the full production design now

- **Pro:** Covers every failure mode in the research, including attempt tables, an inbox worker, an outbox, a double-entry ledger, three reconciliation loops and Route.
- **Con:** Several weeks of work and 8+ new tables, for a system that hasn't taken its first real payment. Most of it automates what a person can do at this volume.

### Option B — MVP hardening: close every money-loss path, defer the rest behind written triggers (chosen)

- **Pro:** About 6–8 days of work: one new table, two new columns, no new workers. Every captured payment ends in a state an admin can see. Each deferred item has a trigger that says when to build it.
- **Con:** Reconciliation is manual (a weekly sheet). There is no audit ledger. Refunds are admin-triggered, so someone has to work the queue.

### Option C — Change nothing until a Razorpay account exists

- **Pro:** No work now.
- **Con:** The gaps above are design bugs, not configuration. They will be live on the first real payment.

## Decision

Build Option B. These rules are binding for all payment code:

1. **Razorpay holds late money, not us.** Every Razorpay order is created with `payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 20, manual_expiry_period: 20, refund_speed: 'normal' } }`. That window and the stale-reservation timeout come from one constant (`PAYMENT_HOLD_MINUTES = 20`, in `packages/types`, reused as the backend's `PAYMENT_CAPTURE_WINDOW_MINUTES`). Razorpay counts the window from each payment's creation, not from the order's, so it does not by itself stop a payment started after the sweep cancelled the order. The mobile app therefore also closes the Checkout sheet before the hold expires (Checkout `timeout` = hold less time elapsed less a 60-second buffer; with under 60 seconds of that left the sheet is not opened and the customer is told to place the order again). A payment started after that still lands in `refund_required` (rule 4).
2. **One capture path.** The webhook, the sweep and both cancel paths confirm a payment only through `OrderPaymentService.applyCapture()`. It confirms only when the payment's `order_id`, `amount` (paise) and `currency` (`INR`) all match the order. Confirmation remains the guarded `UPDATE … WHERE status = 'pending_payment'`.
3. **Ask before cancelling.** No code cancels a `pending_payment` order that has a `razorpay_order_id` without first fetching that order's payments from Razorpay:
   - Any payment `captured` → `applyCapture()`.
   - Any payment `created` or `authorized` → do not cancel (the sweep waits; customer and admin cancel return 400).
   - Razorpay unreachable → do not cancel (the sweep skips the order; cancel returns 503).
   - Otherwise → cancel.
4. **Captured money always has a visible status.** A capture that can't confirm its order sets the order to `refund_required` and records the payment id. That happens when the order is already `cancelled`, or when the amount, currency or order id doesn't match. It is never just logged.
5. **Refunds are admin-triggered and recorded before Razorpay is called.**
   - Each refund is a `refunds` row with its own `idempotency_key`, sent as `X-Refund-Idempotency`. Retries reuse that key and the identical body, and a key is never regenerated for the same refund.
   - Each row also has a unique `receipt`.
   - The admin's request makes one Razorpay attempt, then the receipt lookup below; the retries (three attempts, 0, 1 and 2 seconds apart) run in the 5-minute sync job, so the request is not held for a minute.
   - Successful refunds never total more than the captured amount, enforced under a row lock on the order.
   - A refund tagged to a vendor group also cannot exceed that group's subtotal plus loading fee, less the group's non-failed refunds, checked under the same lock.
6. **Refund status follows money movement.**
   - A full refund puts the order in `refund_pending` until Razorpay reports `processed`, then `refunded`.
   - A failed full refund returns the order to `refund_required`.
   - Partial refunds never change the order status.
   - A 5-minute job moves refunds from `submitted` to `processed` or `failed` by fetching them from Razorpay. It also re-sends any `requested` refunds with their stored key, with the full set of retries (rule 5).
   - `POST /admin/orders/:id/refund` answers 202 Accepted, not an error, when the refund is still `requested` (Razorpay's answer could not be confirmed, including a client error whose receipt lookup failed). The admin UI says it is pending and not to resubmit. It answers 400 when the refund ends `failed`: a client error with a receipt lookup that confirms no refund exists (Razorpay's message), or Razorpay reporting the refund as failed ("Razorpay reported this refund as failed."). A failed row stays and the refund can be retried.
7. **The webhook never fails because of a notification**, and stores `x-razorpay-event-id` under a unique index.

Order statuses become `pending_payment | confirmed | cancelled | refund_required | refund_pending | refunded`, enforced by a CHECK constraint.

## Why

- **Capture window.** Refunding a captured payment costs about 2.36% (2% fee + 18% GST), which Razorpay keeps; that is roughly ₹1,180 on a ₹50,000 order. An authorised payment that is never captured is auto-refunded by Razorpay at no fee. Aligning the two timers turns the most likely loss into a free automatic refund. The window is per payment, though, so a customer whose sheet is still open when the sweep cancels the order (about minute 21) could start a fresh payment that auto-captures. Closing the sheet in the app before the hold expires removes the common way into that case; the rest is the visible, refundable `refund_required` of rule 4, which costs the fee.
- **Razorpay's API as a second signal.** Razorpay disables a webhook endpoint after 24 hours of failures, keeps delivery logs for only 3 hours, and recommends polling its APIs for business-critical flows. The sweep already runs every 5 minutes, so it doubles as the poller.
- **No `FOR UPDATE SKIP LOCKED` in the sweep** (an external reviewer suggested it). Concurrent sweeps are already safe, because only one guarded UPDATE can succeed, as 0049 established. Claiming rows with a lock would hold that lock across the Razorpay HTTP call. That is the transaction-across-external-call pattern checkout already avoids, because it exhausts the connection pool.
- **Direct HTTPS for refunds.** razorpay-node 2.9.8 forwards only the `X-Razorpay-Account` and `Content-Type` headers (`getValidHeaders` in `node_modules/razorpay/dist/api.js`), so it silently drops `X-Refund-Idempotency`. Refund creation is therefore one `fetch` call with HTTP Basic auth. The SDK is still used for everything else.
- **Admin-triggered refunds.** Policy refunds (cancellations, vendor rejections, returns) need judgement anyway. The no-judgement case, late money, is mostly handled by rule 1, and the rest lands in a visible `refund_required` queue (rule 4).
- **Deliberate deviation from the full design.** No ledger, no inbox/outbox, no reconciliation engine. Mitigation: a weekly reconciliation sheet (see Consequences), plus measurable triggers for each deferred piece, listed in `docs/research/payments/reports/Payment MVP scope.md` §4.

## Consequences

- `orders.status` gains two values. Both `Record<OrderStatus, string>` label maps (admin and mobile) must cover them, or type-checking fails.
- `OrdersService.adminRefund(orderId)` is replaced by `RefundsService.requestRefund(...)`. `POST /admin/orders/:id/refund` now takes `{ reason, amountPaise?, vendorGroupId? }`.
- `PaymentProviderService.refundPayment` and the no-op `markCaptured` are removed. The interface gains `fetchOrderPayments`, `createRefund`, `fetchRefunds` and `fetchRefund`.
- Vendors can't advance a vendor group whose order is `refund_required` or `refund_pending`, the same as for `refunded` and `cancelled`.
- Customer cancel can now return 400 ("a payment is in progress") or 503 ("could not verify payment status").
- **The refundable amount is what Razorpay actually captured.** It is stored in `orders.captured_paise` wherever `razorpay_payment_id` is stored, and falls back to `grand_total` when NULL. The admin `OrderDto` exposes `capturedPaise`.
- **Razorpay 408 and 429 responses are classified as retryable (`server`).** This is safe because refunds carry a stable idempotency key. Order creation is never retried.
- **One exception to rule 4:** a captured payment that cannot be bound to its order, because the order is already `confirmed`, `refund_required`, `refund_pending` or `refunded` with a different payment id, gets no order status. The `orders` row has one payment column, and Razorpay allows one successful payment per order, so this is practically unreachable. `applyCapture` logs it at error level and returns `ignored`; the webhook is still kept in `payment_events`.
- **Live-payment gate:** no live payments until the seven Razorpay test-mode checks in `docs/payments-test-mode-checklist.md` pass. These include capture-window timing measured from order creation and from payment creation.
- **Ops:** a weekly reconciliation sheet, built from `apps/backend/scripts/payments-recon-export.sql` plus Razorpay's settlement report.

## Open questions

- **Vendor payout model: chosen by the owner, 2026-12-25.** Golden Abode collects the full customer payment and pays each vendor later. How the money is held and sent is still open (next item), and so are: when a vendor is paid (for example, some days after delivery), our commission, and who bears the Razorpay fee and refunds. Nothing in the code records what a vendor is owed or has been paid.
- **Vendor payout legality (launch blocker, not code).** Does collecting for vendors into the platform's account and paying them by hand comply with RBI's 2025 PA Master Direction (paras 10(b), 13(f))? Or is Razorpay Route required? Who carries refunds, disputes and settlement shortfalls? This needs a lawyer or payments compliance specialist.
- **Published cancellation and refund policy.** E-Commerce Rules 2020, Rule 4(8) (symmetric cancellation charges) and Rule 4(10) (refund "within a reasonable period"). This needs its own decision record. The proposed SLA is "refund initiated within 2 business days".
- **COD.** Out of scope here. The `refunds` table allows `rail = 'manual_payout'` so COD can reuse it later.
- **Checkout retry after a lost response** (a retry gets "cart is empty"). Deferred as D1 in `docs/research/payments/reports/Payment MVP scope.md`.
- **Fix before live payments: done 2026-12-25** (branch `fix/razorpay-live-readiness`), after the first runs against a Razorpay test account:
  - **Refund request dedupe.** The admin form sends a `requestId`, stored unique in `refunds.client_request_id`. A resend returns the recorded refund; the same id with different details gets 409. The admin page saves the id and the typed form in `sessionStorage` before sending, so closing the popup or reloading does not lose them. After a lost response or a 409 the same id is sent again until the refund history shows that refund (`AdminRefundRowDto.requestId`). The button stays off while that history cannot be loaded.
  - **Failed and stuck refunds are visible.** `AdminOrderDto.refundNeedsAttention` is true when a refund has been `requested` for over an hour, or failed and no later refund covers it (at least the same amount, for the same vendor group or the whole order) and the order is not refunded or being refunded in full. There is no way yet to dismiss a failed refund the admin decides not to repeat. The orders page marks these and has a "Refund problem" filter.
  - **Persistent 409.** Razorpay also sends 409 when a key was already used with a different body. That is now a client error, not a retry. Other 409s are still retried, and show under "Refund problem" after an hour.
  - **Low balance.** Razorpay refuses a refund above the account balance with only "invalid request sent". The admin now sees the likely cause.
- **Still open before live payments** (every known problem, handled or not, is listed in [payments-problem-coverage.md](../payments-problem-coverage.md)):

  | Item                                                                                                   | Needs                                                       |
  | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
  | T2 capture-window timing, T4 abandoned UPI                                                             | Timed manual runs                                           |
  | T7 webhook retry                                                                                       | A public URL and a webhook set up in the Razorpay dashboard |
  | T8 Checkout timeout                                                                                    | A device build with `react-native-razorpay`                 |
  | T1 on the live account                                                                                 | KYC                                                         |
  | A payment that stays `created` holds its stock, with no upper limit in our code                        | T4's result, then decide on a limit                         |
  | A balance float for refunds                                                                            | A business decision on the amount                           |
  | No alert reaches a person when a payment or refund has a problem: it is logged and shown in admin only | Choose a channel (email is enough)                          |
  | Chargebacks are handled only from Razorpay's emails and dashboard                                      | Someone named to watch them; each has a deadline            |

- **Deferred past merge:**
  - **Vendors can't see that an order is being refunded.** `OrderVendorGroupDto` doesn't expose the parent order's status, so a vendor sees "Confirmed" under a `refund_pending` order until they press Ship.
  - **A capture after a cancel whose webhook never arrives** is found only by the weekly reconciliation step that compares Razorpay's payments export. The sweep does not re-check cancelled orders.

## Sources

- Razorpay capture settings via API — https://razorpay.com/docs/payments/payments/capture-settings/api.md
- Razorpay normal refunds, idempotent (`X-Refund-Idempotency`) — https://razorpay.com/docs/api/refunds/normal-refunds-idempotent.md
- Razorpay create normal refund (refund states, `receipt`) — https://razorpay.com/docs/api/refunds/create-normal.md
- Razorpay webhook FAQs (24h disable, 3h logs) — https://razorpay.com/docs/webhooks/faqs/
- Razorpay webhook best practices (poll for business-critical flows) — https://razorpay.com/docs/webhooks/best-practices/
- Razorpay pricing (2% + 18% GST) — https://razorpay.com/pricing/
