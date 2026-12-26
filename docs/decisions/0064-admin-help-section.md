# 0064 — Help section in the admin panel

- **Date:** 2026-12-26
- **Status:** Accepted and built (not merged)
- **Supersedes / Superseded by:** —

## Context

Staff had no guide to the admin panel. The owner wants one complete, easy, visual guide for the whole
admin panel. Full design: [spec](../superpowers/specs/2026-12-26-admin-help-page-design.md).

## Options considered

### Option A — Help section inside the admin panel

- **Pro:** always at hand, behind the panel's own sign-in, and deployed with the screens it describes.
- **Con:** changing the text needs a deploy.

### Option B — Hosted claude.ai page

- **Pro:** no deploy.
- **Con:** a separate link and separate access for each member of staff. Tried first, then dropped by the owner.

## Decision

Option A. **Help** is in the left menu (`/help`), with one page per job (`/help/:slug`) and a **Help with this page**
link on every screen except the catalog ones (see Open follow-ups). The text is in English and Hinglish. Button and screen names stay in English in both, because
that is what the screens show.

**Rule:** a change to a screen's buttons or steps updates its help text (both languages) and screenshot in the same PR.

## Why

Staff already sign in to the panel, so there is nothing extra to share or manage. Typed content files need no new
dependency and let tests check that every covered screen has help and that no link is dead.

## Consequences

- Text: `apps/admin/src/content/help/`. Screenshots: `apps/admin/src/assets/help/`. Links from screens:
  `apps/admin/src/constants/helpLinks.ts`. A new route without a help link fails `HelpPage.spec.tsx`.
- Screenshots and text are static files that can be downloaded without signing in, so they hold made-up data only and
  never a password or secret key.
- Differs from the spec: 27 jobs instead of 30 (some merged), of which the 8 catalog jobs are not here yet, a language switch was added, and status meanings are
  checked against the label lists by a test instead of being generated from them.

## Open follow-ups

| Item                                       | Blocked on               | Notes                                                                                                    |
| ------------------------------------------ | ------------------------ | -------------------------------------------------------------------------------------------------------- |
| Help for the catalog screens (8 jobs)      | Catalog onboarding merge | Written for the new brand and product screens, which are not on main. Add it with, or after, that work   |
| Walk through the steps on a real backend   | Owner                    | Steps were written from the code and screenshots used sample data. Check refund, cancel and unlock first |
| Next button and search on the 20-row lists | Decision                 | Several lists stop at 20 rows. Help says so                                                              |
| Editing help without a deploy              | Later                    | Needs a backend. Only worth it if the text changes often                                                 |
| Script to retake the screenshots           | Later                    | They were taken with a throwaway Playwright script that is not in the repo                               |
