import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import {
  AppText,
  EmptyState,
  LoadingState,
  Notice,
  Screen,
  Surface,
  formatDate,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import { listMyActivity, type RequesterActivity } from '@/lib/requester-api';

export default function RequesterActivityScreen() {
  const [activities, setActivities] = useState<RequesterActivity[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setActivities(await listMyActivity());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load account activity.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  return (
    <Screen
      title="My Activities"
      subtitle="A record of updates made to your requests and requester account."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {loading ? <LoadingState label="Loading activity…" /> : activities.length === 0 ? (
        <Surface><EmptyState title="No activity to show" description="Updates to your requests will appear here." /></Surface>
      ) : activities.map((activity) => (
        <Surface key={activity.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText style={{ fontFamily: 'JakartaBold', fontSize: 11 }}>{activity.action}</AppText>
              <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                {activity.entityName} {activity.entityKey ? `· ${activity.entityKey}` : ''}
              </AppText>
            </View>
            <AppText style={{ color: BrandColors.textSecondary, fontSize: 8 }}>{formatDate(activity.changedAt)}</AppText>
          </View>
          {activity.reason ? <AppText style={{ color: BrandColors.textSecondary, fontSize: 10, lineHeight: 16 }}>{activity.reason}</AppText> : null}
        </Surface>
      ))}
    </Screen>
  );
}
