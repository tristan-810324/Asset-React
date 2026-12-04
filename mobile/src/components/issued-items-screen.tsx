import { useCallback, useState } from 'react';
import { Alert, RefreshControl, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import {
  ActionButton,
  AppText,
  EmptyState,
  LoadingState,
  Notice,
  Screen,
  StatusPill,
  Surface,
  formatDate,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import {
  decideMyIssuanceBatch,
  listMyIssuanceActivity,
  listMyPendingIssuanceBatches,
  type IssuanceBatch,
} from '@/lib/requester-api';

export default function IssuedItemsScreen() {
  const [batches, setBatches] = useState<IssuanceBatch[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [activity, pending] = await Promise.all([
        listMyIssuanceActivity(),
        listMyPendingIssuanceBatches(),
      ]);
      setBatches(activity);
      setPendingIds(pending.map((batch) => batch.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load issuance records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const acknowledge = (batch: IssuanceBatch) => {
    Alert.alert(
      'Acknowledge issued items?',
      'Confirm only if you have received these items and the details are correct.',
      [
        { text: 'Not now', style: 'cancel' },
        {
          text: 'Acknowledge',
          onPress: () => {
            setBusyId(batch.id);
            setError('');
            void decideMyIssuanceBatch(batch.id)
              .then(() => load())
              .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not acknowledge this issuance.'))
              .finally(() => setBusyId(''));
          },
        },
      ],
    );
  };

  return (
    <Screen
      title="Issued Items"
      subtitle="Review assets issued to you or your department and acknowledge newly received items."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {loading ? <LoadingState label="Loading issuance records…" /> : batches.length === 0 ? (
        <Surface>
          <EmptyState title="No issuance records yet" description="New assets and acknowledgment requests will appear here." />
        </Surface>
      ) : batches.map((batch) => {
        const needsAcknowledgement = pendingIds.includes(batch.id);
        return (
          <Surface key={batch.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>
                  Issuance · {batch.employeeCode || 'Department'}
                </AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                  {batch.employeeName} · {formatDate(batch.requestedAt)}
                </AppText>
              </View>
              <StatusPill status={needsAcknowledgement ? 'Pending Acknowledgment' : batch.status} />
            </View>
            {batch.usePurpose ? <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>Purpose: {batch.usePurpose}</AppText> : null}
            {batch.items.map((item) => (
              <View key={item.issuanceId} style={{ gap: 3, borderTopWidth: 1, borderTopColor: '#EEF2F7', paddingTop: 10 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 11 }}>{item.itemName}</AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                  {item.itemCode} · Qty {item.quantity} {item.unitOfMeasure} · {item.condition || 'Condition not recorded'}
                </AppText>
                {item.recipientLocation ? (
                  <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>Location: {item.recipientLocation}</AppText>
                ) : null}
                {item.issueBehavior === 'returnable' && batch.expectedReturnDate ? (
                  <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>Expected return: {formatDate(batch.expectedReturnDate)}</AppText>
                ) : null}
              </View>
            ))}
            {needsAcknowledgement ? (
              <ActionButton
                title={busyId === batch.id ? 'Please wait…' : 'Acknowledge receipt'}
                onPress={() => acknowledge(batch)}
                disabled={Boolean(busyId)}
              />
            ) : null}
          </Surface>
        );
      })}
    </Screen>
  );
}
