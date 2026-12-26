import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { ROUTES } from '@/constants/routes';
import { useSessionBootstrap } from '@/hooks/useSessionBootstrap';
import { tokenStorage } from '@/services/storage/tokenStorage';
import { selectIsHydrated, useAuthStore } from '@/store';
import { ApprovalsPage } from '@/pages/ApprovalsPage';
import { ArtisansPage } from '@/pages/ArtisansPage';
import { ArtisanVerificationPage } from '@/pages/ArtisanVerificationPage';
import { ArtisanHireRequestsPage } from '@/pages/ArtisanHireRequestsPage';
import { ArtisanHireRequestsTrackingPage } from '@/pages/ArtisanHireRequestsTrackingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { UsersPage } from '@/pages/UsersPage';
import { CatalogCategoriesPage } from '@/pages/CatalogCategoriesPage';
import { CatalogProductsPage } from '@/pages/CatalogProductsPage';
import { CatalogImportPage } from '@/pages/CatalogImportPage';
import { CatalogReviewQueuePage } from '@/pages/CatalogReviewQueuePage';
import { VendorsPage } from '@/pages/VendorsPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { DriversPage } from '@/pages/DriversPage';
import { DeliveryQueuePage } from '@/pages/DeliveryQueuePage';
import { DeliveryBoardPage } from '@/pages/DeliveryBoardPage';
import styles from '@/styles/shared.module.css';

// Loaded only when opened: the guide's text is large and most visits never need it.
const HelpPage = lazy(() => import('@/pages/HelpPage').then((m) => ({ default: m.HelpPage })));
const HelpTopicPage = lazy(() =>
  import('@/pages/HelpTopicPage').then((m) => ({ default: m.HelpTopicPage })),
);

function HelpOutlet() {
  return (
    <Suspense fallback={<p className={styles.pageSubtitle}>Loading help…</p>}>
      <Outlet />
    </Suspense>
  );
}

function ProtectedRoute() {
  const isHydrated = useAuthStore(selectIsHydrated);
  const hasSession = useSessionBootstrap();
  const hasToken = Boolean(tokenStorage.getAccessToken());

  if (!isHydrated) {
    return <p className={styles.pageSubtitle}>Loading session…</p>;
  }

  if (!hasToken || !hasSession) {
    return <Navigate to={ROUTES.login} replace />;
  }

  return <Outlet />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.register} element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />
          <Route path={ROUTES.approvalsVendors} element={<ApprovalsPage />} />
          {/* Decision 0058: verifying an ustaad also approves the account, so the
              separate approvals tab is gone; old links land on verification. */}
          <Route
            path={ROUTES.approvalsArtisans}
            element={<Navigate to={ROUTES.artisanVerification} replace />}
          />
          <Route path={ROUTES.artisans} element={<ArtisansPage />} />
          <Route path={ROUTES.artisanVerification} element={<ArtisanVerificationPage />} />
          <Route path={ROUTES.artisanHireRequests} element={<ArtisanHireRequestsPage />} />
          <Route
            path={ROUTES.artisanHireRequestsAll}
            element={<ArtisanHireRequestsTrackingPage />}
          />
          <Route path={ROUTES.users} element={<UsersPage />} />
          <Route path={ROUTES.vendors} element={<VendorsPage />} />
          <Route path={ROUTES.orders} element={<OrdersPage />} />
          <Route path={ROUTES.drivers} element={<DriversPage />} />
          <Route path={ROUTES.deliveryQueue} element={<DeliveryQueuePage />} />
          <Route path={ROUTES.deliveryBoard} element={<DeliveryBoardPage />} />
          <Route path={ROUTES.catalogCategories} element={<CatalogCategoriesPage />} />
          <Route path={ROUTES.catalogProducts} element={<CatalogProductsPage />} />
          <Route path={ROUTES.catalogImport} element={<CatalogImportPage />} />
          <Route path={ROUTES.catalogReview} element={<CatalogReviewQueuePage />} />
          <Route element={<HelpOutlet />}>
            <Route path={ROUTES.help} element={<HelpPage />} />
            <Route path={ROUTES.helpTopic} element={<HelpTopicPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
    </Routes>
  );
}
