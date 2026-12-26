# PR #46 review: mobile delivery module

Reviewed 2026-12-26 at commit `764984b`, for Tarun. The driver, vendor and customer flows work end to end. One bug
was fixed on this branch; two small ones are left for you, and two are for the backend.

## Summary

| #   | Issue                                                             | Owner   | State                     |
| --- | ----------------------------------------------------------------- | ------- | ------------------------- |
| 1   | An open job screen does not show STOP after a refund              | Mobile  | **Fixed on this branch**  |
| 2   | The customer's screen stays on "Delivery attempt failed"          | Mobile  | Open                      |
| 3   | The pickup error after a reassignment does not say what happened  | Mobile  | Open                      |
| 4   | The vendor's handover confirmation is gone after reopening        | Backend | Open, nothing for you yet |
| 5   | History says it lists cancelled jobs, but the API leaves them out | Backend | Open, nothing for you yet |

## 1. Fixed: an open job screen did not show STOP

**What happened.** Ops refunded an order while the driver had the job open. 72 seconds later the screen still showed
"Out for delivery" and an active **Deliver** button. The job list polls, but the open job did not, so the driver could
finish the trip before finding out.

**The change.** `useDeliveryJobQuery` in `apps/mobile/src/hooks/delivery/useDelivery.ts` now polls every 60 seconds
(`driverJobsPollMs`, the same as the list) while the job is `assigned` or `picked_up`. It stops once the job is
delivered, failed or cancelled. The pickup, deliver and could-not-deliver screens use the same hook, so they get it too.

**Limit.** The warning can still take up to 60 seconds, and needs a connection. The server refuses the delivery either
way. Push notifications would remove the delay.

## 2. Open: the customer's screen stays on "Delivery attempt failed"

**To reproduce.** Keep the customer's order open, have the driver report "Could not deliver", then have ops start a
re-attempt. The screen makes no more requests, so the new delivery code does not appear until the order is refreshed
or reopened.

**Suggested fix.** In `apps/mobile/src/hooks/orders/useOrders.ts`, add `delivery_failed` to
`IN_DELIVERY_GROUP_STATUSES`.

## 3. Open: unclear message after a reassignment

**To reproduce.** Open the pickup checklist as driver 1, have ops reassign the job to driver 2, then tap **Picked up**.
Driver 1 sees "only an assigned job can be picked up".

**Suggested fix.** In `apps/mobile/app/(screens)/delivery/pickup.tsx`, when the refetched job is `cancelled`, show
something like "This job was given to another driver" and go back to the list.

## 4 and 5. For the backend

- **Handover time.** `GET /vendors/order-groups/:id` does not return `vendorHandedOverAt`, so `VendorHandoverCard` can
  only remember it until the screen closes. Tapping **Handed to driver** again is harmless: the first time is kept.
- **Cancelled jobs in History.** `GET /driver/deliveries?scope=history` returns `delivered` and `failed` only, while the
  developer guide and the History empty state also mention cancelled jobs. We still have to decide which one is right.

## What was tested

The real screens, rendered in a browser with three signed-in users, against this branch's backend and a scratch database.

| Flow                                                                     | Result |
| ------------------------------------------------------------------------ | ------ |
| Vendor: Packed & ready, "waiting for ops" message, handover with a photo | Pass   |
| Driver: job appears by polling, checklist gate, pickup, profile tab      | Pass   |
| Deliver: photo required, wrong code, tries left, right code              | Pass   |
| Five wrong codes, lock screen, ops unlock, new code                      | Pass   |
| Could not deliver, re-attempt, old code refused, new code accepted       | Pass   |
| Customer: delivery code shown, failed status appears by polling          | Pass   |

## Still to check on a real phone

- Taking a photo with the camera, and uploading it (the browser test used a stand-in for the native file code).
- Denying the camera permission.
- The Android back button during pickup and delivery.

## When you rebase PR #48 (rebrand)

- It conflicts with this branch in `app/(tabs)/index.tsx` and `FulfilmentStepper.tsx`.
- Git will not report these: the delivery screens use colour names that #48 removes (`navy`, `brick`, `inkSoft`, `line`,
  `skyTint`, `background`), and the camera and photo permission texts in `app.json` still say "Kailash Stones".
