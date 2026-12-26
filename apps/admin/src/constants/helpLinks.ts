import { ROUTES } from '@/constants/routes';

const job = (slug: string) => `${ROUTES.help}/${slug}`;
const section = (id: string) => `${ROUTES.help}#${id}`;

// Where "Help with this page" goes from each screen: the job itself when the
// screen has one, otherwise that part of the Help page. The catalog screens have
// no help yet: it ships with the new catalog screens (decision 0064).
export const HELP_LINKS: Record<string, string> = {
  [ROUTES.dashboard]: ROUTES.help,
  [ROUTES.approvalsVendors]: job('approve-vendor'),
  [ROUTES.artisans]: job('edit-ustaad'),
  [ROUTES.artisanVerification]: job('verify-ustaad'),
  [ROUTES.artisanHireRequests]: job('review-hire-request'),
  [ROUTES.artisanHireRequestsAll]: job('track-hire-request'),
  [ROUTES.users]: job('manage-user'),
  [ROUTES.vendors]: section('vendors'),
  [ROUTES.orders]: section('orders'),
  [ROUTES.deliveryQueue]: job('assign-driver'),
  [ROUTES.deliveryBoard]: section('delivery'),
  [ROUTES.drivers]: job('add-driver'),
};
