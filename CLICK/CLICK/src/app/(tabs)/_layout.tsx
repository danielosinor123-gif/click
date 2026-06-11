import { Redirect, Tabs } from 'expo-router';

import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';

export default function TabsLayout() {
  const { session, isLoading } = useAuth();

  if (!isLoading && !session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Brand.black,
        tabBarInactiveTintColor: Brand.gray,
        tabBarStyle: { backgroundColor: Brand.white },
        headerStyle: { backgroundColor: Brand.yellow },
        headerTintColor: Brand.black,
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Tabs.Screen name="feed" options={{ title: 'Feed', tabBarLabel: 'Feed' }} />
      <Tabs.Screen name="create" options={{ title: 'New topic', tabBarLabel: 'Create' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarLabel: 'Profile' }} />
    </Tabs>
  );
}
