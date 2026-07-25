import { Redirect, Tabs, useRouter } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { Brand, Shadow } from '@/constants/brand';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  return (
    <View style={styles.iconWrap}>
      {name === 'home' ? (
        <View style={styles.svgIcon}>
          <View style={[styles.homeRoof, focused && styles.homeRoofActive]} />
          <View style={[styles.homeBase, focused && styles.homeBaseActive]} />
          <View style={[styles.homeDoor, focused && styles.homeDoorActive]} />
        </View>
      ) : (
        <View style={styles.gearIcon}>
          <View style={[styles.gearRing, focused && styles.gearRingActive]} />
          <View style={[styles.gearDot, focused && styles.gearDotActive]} />
          <View style={[styles.gearTooth, focused && styles.gearToothActive, { transform: [{ rotate: '0deg' }] }]} />
          <View style={[styles.gearTooth, focused && styles.gearToothActive, { transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.gearTooth, focused && styles.gearToothActive, { transform: [{ rotate: '90deg' }] }]} />
          <View style={[styles.gearTooth, focused && styles.gearToothActive, { transform: [{ rotate: '135deg' }] }]} />
        </View>
      )}
    </View>
  );
}

export default function TabsLayout() {
  const { session, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Brand.black} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Brand.black,
        tabBarInactiveTintColor: Brand.grayLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: styles.header,
        headerTintColor: Brand.black,
        headerTitleStyle: styles.headerTitle,
        headerShadowVisible: false,
      }}>
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Topics',
          tabBarLabel: 'Topics',
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'New topic',
          tabBarLabel: () => null,
          tabBarIcon: () => null,
          tabBarButton: (props) => {
            const { onPress } = props;
            return (
              <Pressable
                onPress={onPress}
                style={styles.fabHitArea}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <View style={styles.fab}>
                  <Text style={styles.fabIcon}>+</Text>
                </View>
              </Pressable>
            );
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon name="gear" focused={focused} />,
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/settings')}
              style={styles.headerGearBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <View style={styles.headerGear}>
                <View style={styles.headerGearRing} />
                <View style={styles.headerGearDot} />
                <View style={[styles.headerGearTooth, { transform: [{ rotate: '0deg' }] }]} />
                <View style={[styles.headerGearTooth, { transform: [{ rotate: '45deg' }] }]} />
                <View style={[styles.headerGearTooth, { transform: [{ rotate: '90deg' }] }]} />
                <View style={[styles.headerGearTooth, { transform: [{ rotate: '135deg' }] }]} />
              </View>
            </Pressable>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Brand.yellow,
  },
  tabBar: {
    backgroundColor: Brand.white,
    borderTopColor: Brand.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 4,
    paddingBottom: Platform.OS === 'ios' ? 20 : 6,
    height: Platform.OS === 'ios' ? 84 : 60,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: -2,
  },
  header: {
    backgroundColor: Brand.yellow,
    shadowColor: 'transparent',
    elevation: 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.black,
    letterSpacing: -0.3,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 28,
  },
  svgIcon: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: 22,
    height: 22,
  },
  homeRoof: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: Brand.grayLight,
    marginBottom: 1,
  },
  homeRoofActive: {
    borderBottomColor: Brand.black,
  },
  homeBase: {
    width: 18,
    height: 10,
    backgroundColor: Brand.grayLight,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  homeBaseActive: {
    backgroundColor: Brand.black,
  },
  homeDoor: {
    position: 'absolute',
    bottom: 0,
    width: 6,
    height: 7,
    backgroundColor: Brand.white,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  homeDoorActive: {
    backgroundColor: Brand.white,
  },
  gearIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
  },
  gearRing: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: Brand.grayLight,
    backgroundColor: 'transparent',
  },
  gearRingActive: {
    borderColor: Brand.black,
  },
  gearDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Brand.grayLight,
  },
  gearDotActive: {
    backgroundColor: Brand.black,
  },
  gearTooth: {
    position: 'absolute',
    width: 2.5,
    height: 20,
    borderRadius: 1.25,
    backgroundColor: Brand.grayLight,
  },
  gearToothActive: {
    backgroundColor: Brand.black,
  },
  fabHitArea: {
    position: 'absolute',
    top: -22,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Brand.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  fabIcon: {
    fontSize: 30,
    fontWeight: '300',
    color: Brand.black,
    marginTop: -2,
  },
  headerGearBtn: {
    marginRight: 16,
  },
  headerGear: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGearRing: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Brand.black,
    backgroundColor: 'transparent',
  },
  headerGearDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Brand.black,
  },
  headerGearTooth: {
    position: 'absolute',
    width: 2.5,
    height: 18,
    borderRadius: 1.25,
    backgroundColor: Brand.black,
  },
});
