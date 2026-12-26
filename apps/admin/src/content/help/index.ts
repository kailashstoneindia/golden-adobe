import type { HelpJob, HelpSection } from '@/types/help.types';

import { approvalsHelp } from './approvals';
import { deliveryHelp } from './delivery';
import { ordersHelp } from './orders';
import { peopleHelp } from './people';
import { vendorsHelp } from './vendors';

export { helpTables } from './lookup';
export { dailyChecklist, helpUi, orderFlow } from './ui';

// In the order of the left-hand menu.
export const helpSections: HelpSection[] = [
  approvalsHelp,
  peopleHelp,
  vendorsHelp,
  ordersHelp,
  deliveryHelp,
];

export const helpJobs: HelpJob[] = helpSections.flatMap((section) => section.jobs);

export const findHelpJob = (slug: string | undefined): HelpJob | undefined =>
  helpJobs.find((job) => job.slug === slug);
