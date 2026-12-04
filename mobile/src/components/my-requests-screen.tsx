import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  ActionButton,
  AppText,
  EmptyState,
  LoadingState,
  Notice,
  Screen,
  StatusPill,
  Surface,
  TextField,
  formatDate,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import {
  cancelMyRequest,
  listMyRequests,
  requestAssetReturn,
  respondToRequest,
  requestTypeLabels,
  type ServiceRequest,
} from '@/lib/requester-api';

const filters = ['All', 'Submitted', 'Needs Information', 'Issued', 'Return Requested', 'Completed', 'Cancelled'];

export default function MyRequestsScreen() {
  const router = useRouter();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setError('');
    try {
      setRequests(await listMyRequests());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load requests.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const visibleRequests = useMemo(() => requests.filter((request) => {
    if (filter === 'All') return true;
    if (filter === 'Completed') return /complete|closed|returned|resolved/i.test(request.status);
    return request.status.toLowerCase() === filter.toLowerCase();
  }), [filter, requests]);

  const performAction = (request: ServiceRequest, action: 'cancel' | 'return') => {
    const isReturn = action === 'return';
    Alert.alert(
      isReturn ? 'Request return confirmation?' : 'Cancel this request?',
      isReturn
        ? 'This asks GSO to inspect and confirm the physical return of your borrowed item.'
        : 'You can only cancel a submitted request or one that needs more information.',
      [
        { text: 'Not now', style: 'cancel' },
        {
          text: isReturn ? 'Request return' : 'Cancel request',
          style: isReturn ? 'default' : 'destructive',
          onPress: () => {
            setBusyId(request.id);
            setError('');
            void (isReturn ? requestAssetReturn(request.id) : cancelMyRequest(request.id))
              .then(() => load())
              .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'The action could not be completed.'))
              .finally(() => setBusyId(''));
          },
        },
      ],
    );
  };

  const sendReply = async (request: ServiceRequest) => {
    const message = replyDrafts[request.id]?.trim() ?? '';
    if (!message) {
      setError('Write a response before sending it to GSO.');
      return;
    }
    setBusyId(request.id);
    setError('');
    try {
      await respondToRequest(request.id, message);
      setReplyDrafts((current) => ({ ...current, [request.id]: '' }));
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not send your response.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <Screen
      title="My Requests"
      subtitle="Track what you have submitted and take the next supported action."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      <ActionButton title="Create a request" onPress={() => router.push('/(requester)/new-request')} />
      {error ? <Notice message={error} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
        {filters.map((item) => {
          const selected = filter === item;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                borderRadius: 99,
                borderWidth: 1,
                borderColor: selected ? BrandColors.navy : '#DCE3ED',
                backgroundColor: selected ? BrandColors.navy : '#FFFFFF',
                paddingHorizontal: 11,
                paddingVertical: 8,
              }}>
              <AppText style={{ color: selected ? '#FFFFFF' : BrandColors.textSecondary, fontFamily: 'JakartaBold', fontSize: 9 }}>
                {item}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {loading ? <LoadingState label="Loading your requests…" /> : visibleRequests.length === 0 ? (
        <Surface>
          <EmptyState
            title={requests.length === 0 ? 'You have not submitted a request yet' : 'No requests match this status'}
            description={requests.length === 0 ? 'Start by creating a borrowing request from the catalog.' : 'Choose another status filter to see more requests.'}
          />
        </Surface>
      ) : visibleRequests.map((request) => {
        const canCancel = ['Submitted', 'Needs Information'].includes(request.status);
        const canRequestReturn = request.requestType === 'BORROWING' && request.status === 'Issued';
        return (
          <Surface key={request.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>{request.title || requestTypeLabels[request.requestType]}</AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                  {request.referenceNo} · {formatDate(request.createdAt)}
                </AppText>
              </View>
              <StatusPill status={request.status} />
            </View>
            <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
              {requestTypeLabels[request.requestType]}
            </AppText>
            {request.assets.length > 0 ? (
              <View style={{ gap: 5, borderTopWidth: 1, borderTopColor: '#EEF2F7', paddingTop: 10 }}>
                {request.assets.map((asset) => (
                  <AppText key={asset.id} style={{ color: BrandColors.text, fontSize: 10 }}>
                    {asset.itemName} · Qty {asset.quantity}{asset.dueDate ? ` · Due ${formatDate(asset.dueDate)}` : ''}
                  </AppText>
                ))}
              </View>
            ) : null}
            {request.status === 'Needs Information' ? (
              <>
                <Notice tone="info" message="GSO needs more information. Review the latest notification, then send your response below." />
                <TextField
                  label="Response to GSO"
                  value={replyDrafts[request.id] ?? ''}
                  onChangeText={(value) => setReplyDrafts((current) => ({ ...current, [request.id]: value }))}
                  multiline
                  maxLength={2000}
                  placeholder="Provide the information GSO requested…"
                />
                <ActionButton
                  title="Send response"
                  onPress={() => void sendReply(request)}
                  loading={busyId === request.id}
                  disabled={Boolean(busyId)}
                />
              </>
            ) : null}
            {canCancel || canRequestReturn ? (
              <View style={{ flexDirection: 'row', gap: 9 }}>
                {canCancel ? (
                  <View style={{ flex: 1 }}>
                    <ActionButton
                      title={busyId === request.id ? 'Please wait…' : 'Cancel request'}
                      onPress={() => performAction(request, 'cancel')}
                      disabled={Boolean(busyId)}
                      secondary
                    />
                  </View>
                ) : null}
                {canRequestReturn ? (
                  <View style={{ flex: 1 }}>
                    <ActionButton
                      title={busyId === request.id ? 'Please wait…' : 'Request return'}
                      onPress={() => performAction(request, 'return')}
                      disabled={Boolean(busyId)}
                    />
                  </View>
                ) : null}
              </View>
            ) : null}
          </Surface>
        );
      })}
    </Screen>
  );
}
