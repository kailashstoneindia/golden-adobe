# Payment problems: what is handled and what is not

As of 2026-12-26, for the Razorpay integration. The rules behind it are in [decision 0054](decisions/0054-payments-mvp-hardening.md). The checks to pass before live payments are in the [test-mode checklist](payments-test-mode-checklist.md).

**How each item was checked**

- **Razorpay**: seen working against a real Razorpay test account.
- **Tests**: covered by automated tests with a fake Razorpay.
- **Code only**: the protection is in the code, but no test proves it.

## Handled

Specs are in `apps/backend/src/modules/orders/__tests__/` unless a path is given.

### Taking payment

| Problem                                       | What happens                                                      | Checked by                                                           |
| --------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| Payment fails and the customer tries again    | The order stays open and the second payment confirms it           | Razorpay (T3); `webhooks.controller.spec.ts`                         |
| Wrong amount, currency or order               | Never confirmed; the order becomes `refund_required`              | Tests: `webhooks.controller.spec.ts`                                 |
| Payment arrives after the order was cancelled | The order becomes `refund_required`                               | Tests: `webhooks.controller.spec.ts`, `payment-cancellation.spec.ts` |
| Cancelling while a payment is in progress     | The sweep waits; customer and admin cancel are refused            | Razorpay (sweep only); `payment-cancellation.spec.ts`                |
| Razorpay cannot be reached when cancelling    | Nothing is cancelled                                              | Tests: `payment-cancellation.spec.ts`                                |
| "Place order" sent twice                      | The cart row is locked, so the second request finds an empty cart | Code only: `checkout.service.ts`                                     |
| Two customers buy the last item               | Stock rows are locked, checked again and reserved                 | Code only: `checkout.service.ts`                                     |

### Webhooks

| Problem                                 | What happens                                                                               | Checked by                                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Fake or altered webhook                 | Rejected with 400                                                                          | Tests: `webhooks.controller.spec.ts`; a wrong signature was also rejected by the live server on 2026-12-25 |
| The same webhook arrives more than once | Confirmed once                                                                             | Tests: `webhooks.controller.spec.ts`                                                                       |
| The webhook never arrives               | The sweep runs every 5 minutes and asks Razorpay about unpaid orders older than 20 minutes | Razorpay; `payment-cancellation.spec.ts`                                                                   |
| A notification fails after payment      | The order stays confirmed and the webhook succeeds                                         | Tests: `webhooks.controller.spec.ts`                                                                       |

### Refunds

| Problem                                     | What happens                                                         | Checked by                                                                                              |
| ------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| The same refund reaches Razorpay twice      | One refund, by idempotency key                                       | Razorpay (T5)                                                                                           |
| The admin sends again after a lost response | One refund, by `requestId`                                           | Tests: `refunds.service.spec.ts`, `apps/admin/src/pages/OrdersPage.spec.tsx`; browser with a mocked API |
| Refunding more than was paid                | Refused                                                              | Tests: `refunds.service.spec.ts`                                                                        |
| Razorpay takes time to complete a refund    | The order stays `refund_pending` until Razorpay reports it processed | Razorpay (T6); `refunds.service.spec.ts`                                                                |
| The Razorpay balance is too low             | The refund fails and the admin sees the likely cause                 | Razorpay; `apps/backend/src/modules/payments/__tests__/razorpay-provider.service.spec.ts`               |
| A refund fails or gets stuck                | "Refund problem" on the admin orders page                            | Tests: `refunds.service.spec.ts`, `apps/admin/src/pages/OrdersPage.spec.tsx`                            |

## Not handled yet

| Gap                                                            | Effect today                                                                         | Suggested next step                                               | Owner                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------- |
| No alert when a payment or refund has a problem                | It is only logged and shown in admin                                                 | Email alert before live payments                                  | Backend                |
| An abandoned payment can stay `created` at Razorpay            | Its stock stays held with no upper limit                                             | Measure it (T4), then set a limit                                 | Backend                |
| The connection drops while placing an order                    | The order exists, but a retry says "cart is empty"                                   | Open the latest unpaid order instead                              | Mobile                 |
| Razorpay fails while an order is being placed                  | The order is cancelled and its stock released, but the cart is already empty         | Put the items back in the cart                                    | Backend                |
| No test for a double "Place order" or a race for the last item | A later change could break the protection unnoticed                                  | Add concurrent checkout tests                                     | Backend                |
| Chargebacks                                                    | Seen only in Razorpay's emails and dashboard; each has a deadline                    | Name one person to watch them                                     | Business               |
| Matching Razorpay settlements to the bank                      | A manual weekly job ([steps](payments-test-mode-checklist.md#weekly-reconciliation)) | Automate when volume grows                                        | Business               |
| What each vendor is owed or has been paid                      | Not recorded                                                                         | Payouts page, once payout timing, commission and fees are decided | Business, then backend |
| A failed refund the admin decides not to repeat                | Its "Refund problem" marker stays                                                    | Add a dismiss action                                              | Backend                |

## Still to test

| Check                                                                | Waiting for                                                                             |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| T7: a real webhook sent by Razorpay                                  | The webhook to be added in the Razorpay dashboard. The server already has the test keys |
| T2 and T4: payments near the 20-minute limit, abandoned UPI payments | Timed runs                                                                              |
| T8: the payment screen closes on time                                | A phone build with `react-native-razorpay`                                              |
| T1 on the live account                                               | KYC, when going live                                                                    |
