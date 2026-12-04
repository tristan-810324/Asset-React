import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { useSession } from '@/auth/session';
import {
  ActionButton,
  AppText,
  EmptyState,
  LoadingState,
  MetricCard,
  Notice,
  Screen,
  SectionHeading,
  StatusPill,
  Surface,
  formatDate,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import {
  getMyDepartmentIssuanceSummary,
  getMyRequesterIdentity,
  listMyIssuanceActivity,
  listMyPendingIssuanceBatches,
  listMyRequests,
  type RequesterIdentity,
  type ServiceRequest,
} from '@/lib/requester-api';

export default function RequesterDashboardScreen() {
  const router = useRouter();
  const { user } = useSession();
  const [identity, setIdentity] = useState<RequesterIdentity | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [issuedCount, setIssuedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [nextIdentity, nextRequests, issuance, pending, summary] = await Promise.all([
        getMyRequesterIdentity(),
        listMyRequests(),
        listMyIssuanceActivity(),
        listMyPendingIssuanceBatches(),
        getMyDepartmentIssuanceSummary(),
      ]);
      setIdentity(nextIdentity);
      setRequests(nextRequests);
      setIssuedCount(summary.totalIssuedUnits ?? issuance.reduce(
        (total, batch) => total + batch.items.reduce((batchTotal, item) => batchTotal + item.quantity, 0),
        0,
      ));
      setPendingCount(pending.length);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load your requester dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const openRequests = requests.filter((request) => !/cancelled|rejected|closed|complete|returned/i.test(request.status));
  const userName = identity?.firstName || user?.name?.split(' ')[0] || 'Requester';

  return (
    <Screen
      title={`Hello, ${userName}`}
      subtitle="Your Yanga Asset requests, issued items, and account details in one place."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {loading ? <LoadingState label="Loading your overview…" /> : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <MetricCard label="Open requests" value={openRequests.length} note="Currently in progress" />
            <MetricCard label="Issued units" value={issuedCount} note="Your department holdings" />
            <MetricCard label="To acknowledge" value={pendingCount} note="New issuance records" />
          </View>

          <Surface>
            <SectionHeading title="Requester identity" action="View profile" onAction={() => router.push('/(requester)/profile')} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>
                  {identity?.employeeCode ? `Employee no. ${identity.employeeCode}` : 'Add your employee details to get started.'}
                </AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>
                  {identity?.department || 'Department / office not set'}
                </AppText>
              </View>
              <StatusPill status={identity?.status ?? 'Incomplete'} />
            </View>
            {identity?.status !== 'Verified' ? (
              <Notice
                tone="info"
                message={identity?.status === 'Pending'
                  ? 'Your identity details are waiting for GSO review. Request creation is available after verification.'
                  : 'Complete your requester identity and submit it for review before creating requests.'}
              />
            ) : null}
            <ActionButton
              title="Create a request"
              onPress={() => router.push('/(requester)/new-request')}
              disabled={identity?.status !== 'Verified'}
            />
          </Surface>

          <Surface>
            <SectionHeading
              title="Recent requests"
              action="See all"
              onAction={() => router.push('/(requester)/(tabs)/requests')}
            />
            {requests.length === 0 ? (
              <EmptyState title="No requests yet" description="Your submitted requests will appear here." />
            ) : requests.slice(0, 3).map((request) => (
              <View
                key={request.id}
                style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderTopWidth: 1, borderTopColor: '#EEF2F7', paddingTop: 11 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <AppText style={{ fontFamily: 'JakartaBold', fontSize: 11 }}>{request.title || request.referenceNo}</AppText>
                  <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                    {request.referenceNo} · {formatDate(request.createdAt)}
                  </AppText>
                </View>
                <StatusPill status={request.status} />
              </View>
            ))}
          </Surface>

          <Pressable onPress={() => router.push('/(requester)/notifications')} accessibilityRole="button">
            <Surface style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 3 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>Notifications</AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>Review updates from GSO and your request activity.</AppText>
              </View>
              <AppText style={{ color: BrandColors.navy, fontFamily: 'JakartaBold', fontSize: 11 }}>Open →</AppText>
            </Surface>
          </Pressable>
        </>
      )}
    </Screen>
  );
}
