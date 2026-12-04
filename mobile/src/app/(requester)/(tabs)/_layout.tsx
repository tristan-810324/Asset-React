import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { BrandColors } from '@/constants/theme';

const icons = {
  index: { ios: 'square.grid.2x2.fill', android: 'dashboard', web: 'dashboard' },
  requests: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  issued: { ios: 'shippingbox.fill', android: 'inventory_2', web: 'inventory_2' },
  more: { ios: 'ellipsis.circle.fill', android: 'more_horiz', web: 'more_horiz' },
} as const;

export default function RequesterTabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: BrandColors.navy,
        tabBarInactiveTintColor: '#8993A7',
        tabBarLabelStyle: { fontFamily: 'JakartaBold', fontSize: 9, marginBottom: 3 },
        tabBarStyle: {
          height: 62,
          paddingTop: 6,
          borderTopColor: '#E4EAF2',
          backgroundColor: '#FFFFFF',
        },
        tabBarIcon: ({ color }) => (
          <SymbolView
            name={icons[route.name as keyof typeof icons] ?? icons.index}
            tintColor={color}
            size={20}
          />
        ),
      })}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="requests" options={{ title: 'Requests' }} />
      <Tabs.Screen name="issued" options={{ title: 'Issued' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
