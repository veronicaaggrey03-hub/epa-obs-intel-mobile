import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import {
  getUnreadPortalNotificationCount,
  subscribeToPortalNotifications,
} from '../../utils/notifications';

const COLORS = {
  background: '#030914',
  surface: '#071321',
  border: 'rgba(94, 234, 212, 0.16)',
  active: '#34d399',
  inactive: '#64748b',
  cyan: '#22d3ee',
};

export default function TabLayout() {
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    async function refreshCount() {
      try {
        setUnreadNotifications(await getUnreadPortalNotificationCount());
      } catch (error) {
        console.warn('Notification badge refresh failed:', error);
      }
    }

    refreshCount();
    subscribeToPortalNotifications(refreshCount).then((remove) => {
      cleanup = remove;
    });

    return () => cleanup?.();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,

        tabBarActiveTintColor: COLORS.active,
        tabBarInactiveTintColor: COLORS.inactive,

        tabBarShowLabel: true,
        tabBarLabelStyle: styles.label,

        tabBarStyle: styles.tabBar,

        tabBarItemStyle: styles.tabItem,

        tabBarBackground: () => <View style={styles.tabBackground} />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.activeIconBox]}>
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={21}
                color={color}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="inspections"
        options={{
          title: 'Inspections',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.activeIconBox]}>
              <Ionicons
                name={focused ? 'clipboard' : 'clipboard-outline'}
                size={21}
                color={color}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="gis"
        options={{
          title: 'GIS',
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.gisButton,
                focused && styles.activeGisButton,
              ]}
            >
              <Ionicons
                name={focused ? 'map' : 'map-outline'}
                size={24}
                color={focused ? '#02130f' : COLORS.cyan}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="haven"
        options={{
          title: 'H.A.V.E.N',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.activeIconBox]}>
              <Ionicons
                name={focused ? 'sparkles' : 'sparkles-outline'}
                size={21}
                color={color}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Alerts',
          tabBarBadge:
            unreadNotifications > 0 ? unreadNotifications : undefined,
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.activeIconBox]}>
              <Ionicons
                name={
                  focused
                    ? 'notifications'
                    : 'notifications-outline'
                }
                size={21}
                color={color}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.activeIconBox]}>
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={21}
                color={color}
              />
            </View>
          ),
        }}
      />

      {/* Hide the old Expo Explore route */}
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    height: 78,
    paddingTop: 8,
    paddingBottom: 10,

    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
  },

  tabBackground: {
    flex: 1,
    borderRadius: 28,
    backgroundColor: 'rgba(3, 9, 20, 0.97)',
    borderWidth: 1,
    borderColor: COLORS.border,

    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 16,
    },
    shadowOpacity: 0.4,
    shadowRadius: 28,
    elevation: 18,
  },

  tabItem: {
    paddingTop: 1,
  },

  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.2,
    marginTop: 3,
  },

  iconBox: {
    width: 38,
    height: 32,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIconBox: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.24)',
  },

  gisButton: {
    width: 54,
    height: 54,
    borderRadius: 20,
    marginTop: -18,
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#071827',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.42)',

    shadowColor: '#22d3ee',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },

  activeGisButton: {
    backgroundColor: '#34d399',
    borderColor: '#a7f3d0',

    shadowColor: '#34d399',
    shadowOpacity: 0.65,
    shadowRadius: 22,
  },
});
