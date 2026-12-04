import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useSession } from '@/auth/session';
import { AppText, Screen, StatusPill, Surface } from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';

const links = [
  { title: 'Notifications', description: 'Updates about requests and account activity', route: '/(requester)/notifications' },
  { title: 'Requester profile', description: 'Identity details and verification status', route: '/(requester)/profile' },
  { title: 'My activities', description: 'A history of your requester account activity', route: '/(requester)/activity' },
] as const;

export default function RequesterMoreScreen() {
  const router = useRouter();
  const { user, signOut } = useSession();

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'Your saved session will be removed from this device.', [
      { text: 'Stay signed in', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          void signOut().then(() => router.replace('/')).catch((reason: unknown) => {
            Alert.alert('Could not sign out', reason instanceof Error ? reason.message : 'Please try again.');
          });
        },
      },
    ]);
  };

  return (
    <Screen title="More" subtitle="Account, notifications, and support for your requester portal.">
      <Surface>
        <AppText style={{ color: BrandColors.navy, fontFamily: 'JakartaExtraBold', fontSize: 15 }}>
          {user?.name || 'Requester'}
        </AppText>
        <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>{user?.email}</AppText>
        <StatusPill status="BORROWER account" />
      </Surface>

      <View style={{ gap: 10 }}>
        {links.map((link) => (
          <Pressable key={link.title} onPress={() => router.push(link.route)} accessibilityRole="button">
            <Surface style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>{link.title}</AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>{link.description}</AppText>
              </View>
              <AppText style={{ color: BrandColors.navy, fontFamily: 'JakartaBold', fontSize: 14 }}>›</AppText>
            </Surface>
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={confirmSignOut}
        style={({ pressed }) => ({
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 13,
          borderWidth: 1,
          borderColor: '#FECACA',
          backgroundColor: pressed ? '#FEF2F2' : '#FFFFFF',
        })}>
        <AppText style={{ color: '#B91C1C', fontFamily: 'JakartaBold', fontSize: 11 }}>Sign out</AppText>
      </Pressable>
    </Screen>
  );
}
