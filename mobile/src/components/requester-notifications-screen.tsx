import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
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
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type RequesterNotification,
} from '@/lib/requester-api';

export default function RequesterNotificationsScreen() {
  const [notifications, setNotifications] = useState<RequesterNotification[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setNotifications(await listNotifications());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const markRead = async (id: string | number) => {
    setBusy(true);
    setError('');
    try {
      await markNotificationRead(id);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not mark notification as read.');
    } finally {
      setBusy(false);
    }
  };

  const markAllRead = async () => {
    setBusy(true);
    setError('');
    try {
      await markAllNotificationsRead();
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not mark notifications as read.');
    } finally {
      setBusy(false);
    }
  };

  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  return (
    <Screen
      title="Notifications"
      subtitle="Important updates about your requests, issued assets, and account."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {!loading && unreadCount > 0 ? (
        <ActionButton title={`Mark all ${unreadCount} as read`} onPress={() => void markAllRead()} disabled={busy} secondary />
      ) : null}
      {loading ? <LoadingState label="Loading notifications…" /> : notifications.length === 0 ? (
        <Surface><EmptyState title="You're all caught up" description="New updates will appear here." /></Surface>
      ) : notifications.map((notification) => (
        <Surface key={notification.id} style={{ borderColor: notification.readAt ? '#E2E8F0' : '#C7D2FE' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>{notification.title}</AppText>
              <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                {notification.type.replace(/_/g, ' ')} · {formatDate(notification.createdAt)}
              </AppText>
            </View>
            <StatusPill status={notification.readAt ? 'Read' : 'Unread'} />
          </View>
          <AppText style={{ color: BrandColors.textSecondary, fontSize: 10, lineHeight: 16 }}>{notification.message}</AppText>
          {!notification.readAt ? (
            <Pressable
              onPress={() => void markRead(notification.id)}
              disabled={busy}
              accessibilityRole="button"
              style={{ alignSelf: 'flex-start', paddingVertical: 5 }}>
              <AppText style={{ color: BrandColors.navy, fontFamily: 'JakartaBold', fontSize: 10 }}>
                Mark as read
              </AppText>
            </Pressable>
          ) : null}
        </Surface>
      ))}
    </Screen>
  );
}
