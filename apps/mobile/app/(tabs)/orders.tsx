import { Role } from '@golden-abode/types';
import { useCallback } from 'react';

import { HireRequestListRow } from '../../src/components/artisans';
import { DemoScreen } from '../../src/components/demo/DemoScreen';
import { OrderListRow, VendorGroupListRow } from '../../src/components/orders';
import { EmptyStateCard, Text } from '../../src/components/ui';
import { EMPTY_STATE_MESSAGES, ERROR_MESSAGES } from '../../src/constants';
import { useArtisanHireRequestsQuery } from '../../src/hooks/artisans';
import { useAuth } from '../../src/hooks/auth';
import { useOrdersQuery, useVendorOrderGroupsQuery } from '../../src/hooks/orders';
import { Colors } from '../../src/theme';
import { navigateToHireRequestDetail, navigateToOrderDetail } from '../../src/utils';

export default function OrdersTabScreen() {
  const { user } = useAuth();
  const isVendor = user?.role === Role.VENDOR;

  if (isVendor) {
    return <VendorOrdersList />;
  }

  if (user?.role === Role.ARTISAN) {
    return <ArtisanJobsList />;
  }

  return <CustomerOrdersList />;
}

function CustomerOrdersList() {
  const ordersQuery = useOrdersQuery(true);
  const refresh = () => ordersQuery.refetch();
  const handlePress = useCallback((orderId: string) => {
    navigateToOrderDetail(orderId);
  }, []);

  if (ordersQuery.isLoading) {
    return (
      <DemoScreen
        onRefresh={refresh}
        title="Orders"
        subtitle="Track active deliveries and review past orders"
      >
        <Text variant="body" color={Colors.textMuted}>
          Loading orders…
        </Text>
      </DemoScreen>
    );
  }

  if (ordersQuery.isError) {
    return (
      <DemoScreen onRefresh={refresh} title="Orders">
        <EmptyStateCard title="Could not load orders" message={ERROR_MESSAGES.ordersFailed} />
      </DemoScreen>
    );
  }

  const orders = ordersQuery.data ?? [];
  if (orders.length === 0) {
    return (
      <DemoScreen
        onRefresh={refresh}
        title="Orders"
        subtitle="Track active deliveries and review past orders"
      >
        <EmptyStateCard title="No orders yet" message={EMPTY_STATE_MESSAGES.ordersCustomerEmpty} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen
      onRefresh={refresh}
      title="Orders"
      subtitle="Track active deliveries and review past orders"
    >
      {orders.map((order) => (
        <OrderListRow key={order.id} order={order} onPress={handlePress} />
      ))}
    </DemoScreen>
  );
}

function VendorOrdersList() {
  const groupsQuery = useVendorOrderGroupsQuery(true);
  const refresh = () => groupsQuery.refetch();
  const handlePress = useCallback((groupId: string) => {
    navigateToOrderDetail(groupId);
  }, []);

  if (groupsQuery.isLoading) {
    return (
      <DemoScreen
        onRefresh={refresh}
        title="Orders"
        subtitle="Incoming requests from customers on your shop"
      >
        <Text variant="body" color={Colors.textMuted}>
          Loading orders…
        </Text>
      </DemoScreen>
    );
  }

  if (groupsQuery.isError) {
    return (
      <DemoScreen onRefresh={refresh} title="Orders">
        <EmptyStateCard
          title="Could not load orders"
          message={ERROR_MESSAGES.vendorOrderGroupsFailed}
        />
      </DemoScreen>
    );
  }

  const groups = groupsQuery.data ?? [];
  if (groups.length === 0) {
    return (
      <DemoScreen
        onRefresh={refresh}
        title="Orders"
        subtitle="Incoming requests from customers on your shop"
      >
        <EmptyStateCard title="No orders yet" message={EMPTY_STATE_MESSAGES.ordersVendorEmpty} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen
      onRefresh={refresh}
      title="Orders"
      subtitle="Incoming requests from customers on your shop"
    >
      {groups.map((group) => (
        <VendorGroupListRow key={group.id} group={group} onPress={handlePress} />
      ))}
    </DemoScreen>
  );
}

function ArtisanJobsList() {
  const jobsQuery = useArtisanHireRequestsQuery(true);
  const refresh = () => jobsQuery.refetch();
  const subtitle = 'Jobs approved for you by the admin team';

  if (jobsQuery.isLoading) {
    return (
      <DemoScreen onRefresh={refresh} title="Jobs" subtitle={subtitle}>
        <Text variant="body" color={Colors.textMuted}>
          Loading jobs…
        </Text>
      </DemoScreen>
    );
  }

  if (jobsQuery.isError) {
    return (
      <DemoScreen onRefresh={refresh} title="Jobs">
        <EmptyStateCard title="Could not load jobs" message={ERROR_MESSAGES.hireRequestsFailed} />
      </DemoScreen>
    );
  }

  const jobs = jobsQuery.data ?? [];
  if (jobs.length === 0) {
    return (
      <DemoScreen onRefresh={refresh} title="Jobs" subtitle={subtitle}>
        <EmptyStateCard title="No jobs yet" message={EMPTY_STATE_MESSAGES.artisanJobsEmpty} />
      </DemoScreen>
    );
  }

  return (
    <DemoScreen onRefresh={refresh} title="Jobs" subtitle={subtitle}>
      {jobs.map((job) => (
        <HireRequestListRow key={job.id} request={job} onPress={navigateToHireRequestDetail} />
      ))}
    </DemoScreen>
  );
}
