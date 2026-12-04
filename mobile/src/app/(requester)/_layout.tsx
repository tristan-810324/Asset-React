import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/auth/session';
import { LoadingState, Screen } from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';

export default function RequesterLayout() {
  const { user, loading } = useSession();

  if (loading) {
    return (
      <Screen title="Requester Portal" subtitle="Checking your secure session">
        <LoadingState label="Loading your portal…" />
      </Screen>
    );
  }
  if (!user) return <Redirect href="/" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BrandColors.background },
      }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="new-request" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="activity" />
    </Stack>
  );
}
