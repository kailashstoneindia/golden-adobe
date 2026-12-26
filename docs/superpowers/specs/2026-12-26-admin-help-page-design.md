# Admin panel Help page: design

- **Date:** 2026-12-26
- **Status:** Built on 2026-12-26. [Decision 0064](../../decisions/0064-admin-help-section.md) records what was built and where it differs from this design.
- **Branch:** `feat/admin-help-section`. The Catalog section describes `feat/catalog-onboarding-impl` and ships after it

## Intent

Staff who run the marketplace should be able to do any job in the admin panel without asking a developer.
The owner asked for a page inside the panel that is **complete, very intuitive and easy**.

| Goals                                              | Not in this work                                                |
| -------------------------------------------------- | --------------------------------------------------------------- |
| Every admin screen is covered                      | Editing help text from the panel (a text change needs a deploy) |
| An answer is reachable in two clicks or one search | Videos, guided tours, Hindi or other languages                  |
| Written as jobs ("Approve a vendor"), not as menus | Help inside the mobile apps                                     |
| Button names match the screen exactly              | Changing how any existing screen works                          |

**It has failed if** staff have to read a long page to find one step, or the text names a button that isn't there.

**Reader (assumed, not confirmed by the owner):** non-technical operations staff, reading simple English on a computer.

## What staff see

### 1. Help home (`/help`)

A **Help** link sits at the bottom of the left menu.

```
 Help
 What do you want to do?
 [ Search, for example "refund" or "driver"            ]

 START HERE
 [ Sign in and find your way ]   [ Your daily checklist ]

 APPROVALS                  ORDERS                 DELIVERY
 Approve a vendor           Find an order          Assign a driver
 Verify an ustaad           Refund an order        Handle a failed delivery
 ...                        ...                    ...

 LOOK IT UP
 What each status means     What each message means
```

Search filters as you type across titles, steps, messages and everyday words ("money back" finds Refund).
If nothing matches, it says so and shows all topics again.

### 2. A job page (`/help/<job>`)

Every job page has the same shape, so staff learn it once:

```
 Help > Delivery
 Assign a driver                              [ Open Ready to deliver ]
 Send out an order the vendor has packed.

 BEFORE YOU START   The driver must be on the Drivers page and Active.

 1  Open "Ready to deliver". The oldest order is at the top.
 2  Click "Assign" on the order.
 3  Choose a driver and click "Assign driver".
    [ screenshot ]

 WHAT HAPPENS NEXT  The order moves to In transit > Assigned.

 IF SOMETHING GOES WRONG
 "Already assigned"   Someone else assigned it first. Check In transit.

 RELATED   Add a driver · Handle a failed delivery
```

- The **Open** button goes straight to the real screen.
- Actions that move money or are hard to undo get a red **Be careful** box.
- Sections with nothing to say are left out.

### 3. "Help with this page"

Every existing screen gets a small **Help with this page** link at the top right, leading to the jobs for that screen.
It opens in a new tab so half-finished work is not lost.

## Contents: 30 jobs and 2 look-up pages

| Section        | Jobs                                                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start here (2) | Sign in and find your way · Your daily checklist                                                                                                                                                                              |
| Approvals (5)  | Approve or reject a vendor · Verify an ustaad · Follow up on a missing document · Review a hire request · Track or cancel a hire request                                                                                      |
| People (3)     | Find a user and correct their details · Sign out or deactivate an account · Edit an ustaad's profile, bank details or team                                                                                                    |
| Vendors (3)    | Check or edit a vendor's details · Set a vendor's city and categories · Pause or reactivate a listing                                                                                                                         |
| Orders (4)     | Find an order and read it · Refund an order · Cancel an order · Correct a shop's order status                                                                                                                                 |
| Delivery (5)   | Add a driver or vehicle · Assign a driver · Follow or reassign a delivery · Handle a failed delivery · Unlock a delivery after five wrong codes                                                                               |
| Catalog (8)    | Add a brand · Set a category's default HSN code · Add one product · Import many products · Upload many images · Publish products · Clear the review queue · Fix a mistake (edit, retire, restore, delete, merge, undo import) |
| Look it up (2) | What each status means · What each message means                                                                                                                                                                              |

**Daily checklist** order: hire requests, vendor approvals, ustaad verification, Needs refund, Ready to deliver, failed
deliveries, catalog review queue.

The Catalog section replaces `docs/catalog-onboarding-guide.md` (on the catalog branch) as the staff guide. That
file becomes a short pointer to the Help page, so there are not two copies to keep up to date.

## Limits the guide must be honest about

Found while reading the screens. The guide states them; this work does not fix them.

| Limit                                                                                                                                                                          | What the guide says                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Vendor approvals, hire requests, all hire requests, ustaads, ustaad verification, Ready to deliver, In transit and Drivers request only the first 20 rows, with no Next button | "This list shows up to 20." For the queues, clearing items brings up more |
| Brands also lists only the first 20                                                                                                                                            | Use the search box to find the rest                                       |
| All users has Previous and Next but no search box                                                                                                                              | Page through the list                                                     |
| The sign-in page has no "forgot password"                                                                                                                                      | Contact the platform owner                                                |
| Unlock has no confirmation step                                                                                                                                                | Be careful: phone the customer first                                      |
| The panel offers Cancel only for orders in Pending payment or Refunded                                                                                                         | For a paid order, refund it first                                         |

## Approaches

**Where it lives** (the owner picked A):

| Option                         | Trade-off                                                                |
| ------------------------------ | ------------------------------------------------------------------------ |
| **A. Page in the admin panel** | Always at hand and deployed with the screens; text changes need a deploy |
| B. Standalone HTML file        | Quickest, but copies go out of date                                      |
| C. Hosted private page         | No deploy, but outside the product                                       |

**How the text is stored** (proposed):

| Option                         | Trade-off                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| **Typed content files (pick)** | Every job gets the same layout, search is simple, tests can check links; no new dependency |
| Markdown files                 | Nicer to write, but needs a new library and the layout can drift from job to job           |
| A hand-built page per job      | Most freedom, but 32 pages of repeated layout                                              |

## How it is built

All in `apps/admin/src`. No backend, database or mobile changes, and no new runtime dependency.

| Part                                      | Purpose                                                                                                     |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `types/help.types.ts`                     | The shape of a job: slug, section, title, summary, keywords, screen, before, steps, next, problems, related |
| `content/help/*.ts`                       | The text, one file per section                                                                              |
| `pages/HelpPage.tsx`, `HelpTopicPage.tsx` | Home with search, and the job page; an unknown job shows "not found" with a link to Help                    |
| `components/help/`                        | Steps, Be careful box, problem table, screenshot                                                            |
| `utils/helpSearch.ts`                     | Search over the content, in the browser                                                                     |
| `styles/help.module.css`                  | Uses the panel's existing colours and fonts                                                                 |
| `routes.ts`, `AppRouter.tsx`              | `/help` and `/help/:slug`, behind sign-in and loaded only when opened                                       |
| `AdminLayout.tsx`                         | The Help menu link and the "Help with this page" link                                                       |

- **Statuses** on the look-up page come from the panel's own label lists, so they cannot drift from the screens.
- **Screenshots:** about 20, WebP, loaded as you scroll, each with a text description. Existing catalog screenshots are
  reused where they still match.
- **Privacy:** the text and images are static files that can be downloaded without signing in. So screenshots use
  made-up data only, and the guide never contains the registration secret or any password.
- **Accessibility:** works by keyboard, real headings and numbered lists, readable on a phone.

## How we know it is right

1. Tests: every screen in the menu has at least one job; every related job and Open link exists; search finds "refund",
   "money back" and "driver"; "Help with this page" goes to the right place on every screen.
2. Accuracy: each job is walked through in a real browser against a test database, and the text corrected to match.
3. Type-check, lint and the existing admin tests pass.

## Left to the builder

Exact wording, spacing, which steps need a screenshot, and the search ranking.

## Later

| Item                                        | Why later                                            |
| ------------------------------------------- | ---------------------------------------------------- |
| Next buttons and search on the 20-row lists | Changes existing screens; deserves its own decision  |
| Hindi version                               | Wait until the English text has settled              |
| Editing help from the panel                 | Needs a backend; only worth it if text changes often |
